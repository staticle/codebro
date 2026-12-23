// Type checking for the open buffer: go/parser + go/types, the Go
// toolchain's own front end, with stdlib imports served as precompiled
// export data (imports.go).
package main

import (
	"go/ast"
	"go/parser"
	"go/scanner"
	"go/token"
	"go/types"
	"sort"
	"unicode/utf16"
	"unicode/utf8"
)

type diagnostic struct {
	Range    rng    `json:"range"`
	Severity int    `json:"severity"`
	Source   string `json:"source"`
	Message  string `json:"message"`
}

const severityError = 1

// analyze parses and type checks one document and returns its diagnostics.
// It never returns nil: an empty slice marshals as [] and clears the editor.
func analyze(text string) []diagnostic {
	fset := token.NewFileSet()
	file, parseErr := parser.ParseFile(fset, "solution.go", text, parser.AllErrors|parser.ParseComments)
	out := []diagnostic{}
	switch err := parseErr.(type) {
	case nil:
	case scanner.ErrorList:
		for _, item := range err {
			out = append(out, diagnostic{
				Range:    rangeAtTokenPosition(text, item.Pos),
				Severity: severityError,
				Source:   "go",
				Message:  item.Msg,
			})
		}
	default:
		out = append(out, diagnostic{
			Range:    rng{},
			Severity: severityError,
			Source:   "go",
			Message:  parseErr.Error(),
		})
	}
	// A broken syntax tree makes go/types report cascades of noise; the
	// parser's errors are the actionable ones.
	if file == nil || len(out) > 0 {
		return sorted(out)
	}
	config := types.Config{
		Importer:    newImporter(fset),
		FakeImportC: true,
		// The runtime target is wasm, not the host: sizes drive unsafe.Sizeof
		// and struct layout checks.
		Sizes: types.SizesFor("gc", "wasm"),
		Error: func(err error) {
			typed, ok := err.(types.Error)
			if !ok {
				return
			}
			out = append(out, diagnostic{
				Range:    rangeAtPos(fset, text, typed.Pos),
				Severity: severityError,
				Source:   "go",
				Message:  typed.Msg,
			})
		},
	}
	// The error callback already collected every diagnostic; the returned
	// error is only a summary of the first one.
	_, _ = config.Check("solution", fset, []*ast.File{file}, nil)
	return sorted(out)
}

func sorted(diagnostics []diagnostic) []diagnostic {
	sort.SliceStable(diagnostics, func(i, j int) bool {
		if diagnostics[i].Range.Start.Line != diagnostics[j].Range.Start.Line {
			return diagnostics[i].Range.Start.Line < diagnostics[j].Range.Start.Line
		}
		return diagnostics[i].Range.Start.Character < diagnostics[j].Range.Start.Character
	})
	return diagnostics
}

// utf16Length is the LSP character count of s: UTF-16 code units, not bytes
// and not runes (an astral rune is two).
func utf16Length(s string) int {
	length := 0
	for _, r := range s {
		length += len(utf16.Encode([]rune{r}))
	}
	return length
}

// rangeAtPos converts a token.Pos to an LSP range, extending over the token
// that starts there so the editor underlines a word instead of one column.
func rangeAtPos(fset *token.FileSet, text string, pos token.Pos) rng {
	if !pos.IsValid() {
		return rng{}
	}
	file := fset.File(pos)
	if file == nil {
		return rng{}
	}
	offset := file.Offset(pos)
	if offset > len(text) {
		offset = len(text)
	}
	line := file.Line(pos) - 1
	lineStart := file.Offset(file.LineStart(line + 1))
	end := offset + tokenLength(text, offset)
	if end > len(text) {
		end = len(text)
	}
	return rng{
		Start: position{Line: line, Character: utf16Length(text[lineStart:offset])},
		End:   position{Line: line, Character: utf16Length(text[lineStart:end])},
	}
}

// rangeAtTokenPosition converts the parser's byte-column position.
func rangeAtTokenPosition(text string, pos token.Position) rng {
	if pos.Line <= 0 {
		return rng{}
	}
	line := pos.Line - 1
	start, end := lineSpan(text, line)
	column := pos.Column - 1
	if column < 0 {
		column = 0
	}
	if column > end-start {
		column = end - start
	}
	from := start + column
	to := from + tokenLength(text, from)
	if to > end {
		to = end
	}
	return rng{
		Start: position{Line: line, Character: utf16Length(text[start:from])},
		End:   position{Line: line, Character: utf16Length(text[start:to])},
	}
}

// lineSpan is the byte span of a zero-based line, without its newline.
func lineSpan(text string, line int) (int, int) {
	start := 0
	for index := 0; index < line; index++ {
		newline := indexOfByte(text, start, '\n')
		if newline < 0 {
			return len(text), len(text)
		}
		start = newline + 1
	}
	end := indexOfByte(text, start, '\n')
	if end < 0 {
		end = len(text)
	}
	if end > start && text[end-1] == '\r' {
		end--
	}
	return start, end
}

func indexOfByte(text string, from int, target byte) int {
	for index := from; index < len(text); index++ {
		if text[index] == target {
			return index
		}
	}
	return -1
}

func isIdentByte(c byte) bool {
	return c == '_' || c >= '0' && c <= '9' || c >= 'a' && c <= 'z' || c >= 'A' && c <= 'Z'
}

// tokenLength is the byte length of the token at offset: an identifier-ish
// run, one whole rune for other text, and never past the line.
func tokenLength(text string, offset int) int {
	if offset >= len(text) {
		return 0
	}
	if text[offset] == '\n' || text[offset] == '\r' {
		return 0
	}
	if !isIdentByte(text[offset]) {
		if text[offset] < utf8.RuneSelf {
			return 1
		}
		_, size := utf8.DecodeRuneInString(text[offset:])
		return size
	}
	end := offset
	for end < len(text) && isIdentByte(text[end]) {
		end++
	}
	return end - offset
}
