//go:build js && wasm

// The browser bridge: LSP bytes come from the worker through an exported Go
// function, and framed output goes back through a JS callback. The document
// and the stdlib export data are the only inputs, so nothing here touches the
// Go runtime's stubbed browser filesystem.
package main

import (
	"io"
	"syscall/js"
)

// input is buffered: the JS callback must never block, because the Go
// goroutines it feeds cannot run until the callback returns.
var input = make(chan []byte, 64)

// receive keeps the js.Func alive for the lifetime of the program.
var receive js.Func

type channelReader struct {
	pending []byte
}

func (reader *channelReader) Read(p []byte) (int, error) {
	for len(reader.pending) == 0 {
		chunk, ok := <-input
		if !ok {
			return 0, io.EOF
		}
		reader.pending = chunk
	}
	n := copy(p, reader.pending)
	reader.pending = reader.pending[n:]
	return n, nil
}

type jsWriter struct{}

func (jsWriter) Write(p []byte) (int, error) {
	array := js.Global().Get("Uint8Array").New(len(p))
	js.CopyBytesToJS(array, p)
	js.Global().Call("__codebroGoLspSend", array)
	return len(p), nil
}

// streams registers the JS entry points and returns the LSP byte streams.
func streams() (io.Reader, io.Writer) {
	receive = js.FuncOf(func(this js.Value, args []js.Value) any {
		if len(args) == 0 || args[0].Type() != js.TypeObject {
			return nil
		}
		data := make([]byte, args[0].Length())
		js.CopyBytesToGo(data, args[0])
		input <- data
		return nil
	})
	js.Global().Set("__codebroGoLspReceive", receive)
	js.Global().Call("__codebroGoLspReady")
	return &channelReader{}, jsWriter{}
}

// lookupExport reads one package's export data from the preloaded bundle.
func lookupExport(path string) ([]byte, bool) {
	lookup := js.Global().Get("__codebroGoLspExport")
	if lookup.Type() != js.TypeFunction {
		return nil, false
	}
	result := lookup.Invoke(path)
	if result.Type() != js.TypeObject {
		return nil, false
	}
	data := make([]byte, result.Length())
	js.CopyBytesToGo(data, result)
	return data, true
}
