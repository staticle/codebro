//go:build !js

// The host fallback: plain stdio, and export data read from the directory in
// CODEBRO_GO_EXPORTS (written by scripts/go-lsp-build.mjs --unpacked). It
// keeps the server runnable and debuggable without a browser.
package main

import (
	"io"
	"os"
	"path/filepath"
)

func streams() (io.Reader, io.Writer) {
	return os.Stdin, os.Stdout
}

func lookupExport(path string) ([]byte, bool) {
	root := os.Getenv("CODEBRO_GO_EXPORTS")
	if root == "" {
		return nil, false
	}
	data, err := os.ReadFile(filepath.Join(root, filepath.FromSlash(path)+".a"))
	if err != nil {
		return nil, false
	}
	return data, true
}
