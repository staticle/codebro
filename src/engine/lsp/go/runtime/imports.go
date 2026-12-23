// Stdlib type information for go/types.
//
// The wasm has no filesystem, so the importer cannot read GOROOT export data.
// The worker preloads a bundle of export data and exposes a synchronous JS
// lookup (stream_js.go); on a host the same lookup reads a directory.
package main

import (
	"bytes"
	"fmt"
	"go/importer"
	"go/token"
	"go/types"
	"io"
)

// lookupExport returns the compiler export data for an import path.
func newImporter(fset *token.FileSet) types.Importer {
	return importer.ForCompiler(fset, "gc", func(path string) (io.ReadCloser, error) {
		data, ok := lookupExport(path)
		if !ok {
			return nil, fmt.Errorf("no export data for %q", path)
		}
		return io.NopCloser(bytes.NewReader(data)), nil
	})
}
