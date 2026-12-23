// A purpose-built Go language server for the browser worker.
//
// It speaks LSP over the streams from protocol.go and answers with the Go
// toolchain's own front end (go/parser + go/types). Diagnostics are the
// implemented feature: the initialize result advertises document sync only,
// and the completion/hover/definition requests answer null because nothing
// behind them would be honest yet.
package main

import (
	"bufio"
	"encoding/json"
)

type server struct {
	reader  *bufio.Reader
	writer  *bufio.Writer
	uri     string
	text    string
	version int
}

func main() {
	reader, writer := streams()
	s := &server{reader: bufio.NewReader(reader), writer: bufio.NewWriter(writer)}
	s.serve()
}

// serve reads messages until the stream ends or the client exits.
func (s *server) serve() {
	for {
		request, err := readMessage(s.reader)
		if err != nil {
			return
		}
		if !s.handle(request) {
			return
		}
	}
}

// handle dispatches one message; false stops the server.
func (s *server) handle(request *message) bool {
	switch request.Method {
	case "initialize":
		s.respond(request, map[string]any{
			"capabilities": map[string]any{
				"positionEncoding": "utf-16",
				"textDocumentSync": map[string]any{"openClose": true, "change": 1},
			},
			"serverInfo": map[string]any{"name": "Go (worker)", "version": "0.1.0"},
		})
	case "initialized":
	case "shutdown":
		s.respond(request, nil)
	case "exit":
		return false
	case "textDocument/didOpen":
		var params struct {
			TextDocument struct {
				URI     string `json:"uri"`
				Version int    `json:"version"`
				Text    string `json:"text"`
			} `json:"textDocument"`
		}
		if json.Unmarshal(request.Params, &params) == nil {
			s.open(params.TextDocument.URI, params.TextDocument.Text, params.TextDocument.Version)
		}
	case "textDocument/didChange":
		var params struct {
			TextDocument struct {
				URI     string `json:"uri"`
				Version int    `json:"version"`
			} `json:"textDocument"`
			ContentChanges []struct {
				Text string `json:"text"`
			} `json:"contentChanges"`
		}
		if json.Unmarshal(request.Params, &params) == nil {
			text := s.text
			if len(params.ContentChanges) > 0 {
				text = params.ContentChanges[len(params.ContentChanges)-1].Text
			}
			s.open(params.TextDocument.URI, text, params.TextDocument.Version)
		}
	case "textDocument/didClose":
		s.publish([]diagnostic{})
		s.uri = ""
		s.text = ""
	default:
		if len(request.ID) > 0 {
			s.respond(request, nil)
		}
	}
	return true
}

// open stores the document and publishes its diagnostics. Analysis is
// synchronous: the next message (a keystroke) must not race a stale publish.
func (s *server) open(uri, text string, version int) {
	s.uri = uri
	s.text = text
	s.version = version
	s.publish(analyze(text))
}

func (s *server) publish(diagnostics []diagnostic) {
	if s.uri == "" {
		return
	}
	_ = writeMessage(s.writer, map[string]any{
		"jsonrpc": "2.0",
		"method":  "textDocument/publishDiagnostics",
		"params": map[string]any{
			"uri":         s.uri,
			"version":     s.version,
			"diagnostics": diagnostics,
		},
	})
}

// respond answers a request; notifications (no ID) get no response.
func (s *server) respond(request *message, result any) {
	if len(request.ID) == 0 {
		return
	}
	_ = writeMessage(s.writer, map[string]any{
		"jsonrpc": "2.0",
		"id":      json.RawMessage(request.ID),
		"result":  result,
	})
}
