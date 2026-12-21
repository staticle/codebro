Given a C++ program split into lines, delete `//` line comments and `/* ... */` block comments and return the remaining code in the same line-array form, leaving out any line that becomes empty. The constraint that shapes the solution is that block comments cross line boundaries: the newline between two source lines is implicit, so a block comment can delete it and glue the code on either side together (`["a/*comment", "line", "more_comment*/b"]` becomes `["ab"]`). The naive trap is processing each line independently with a line-local state or a regex: that either loses the text after `*/` or wrongly emits the fragments before and after the comment as two separate lines.

## Approach

Sweep the characters once while carrying two pieces of state across lines:

- `block`, whether the current position is inside a block comment.
- `t`, a buffer of code characters since the last emitted line - it deliberately survives line boundaries.

For each line, walk `i` from left to right:

- Inside a block, check for `*/`: close the block and skip both characters; otherwise skip the current character.
- Outside a block, `/*` opens a block and skips both characters; `//` abandons the rest of the line; anything else is code and is appended to `t`.
- Every two-character test needs `i + 1 < m`, so a trailing `/` is just text.

After the line, flush `t` as one output line only if the block is closed and `t` is non-empty.

```text
ans = [], t = [], block = false
for s in source:
    i = 0
    while i < len(s):
        if block:
            if i + 1 < len(s) and s[i:i+2] == "*/":
                block = false; i += 2; continue
        else:
            if i + 1 < len(s) and s[i:i+2] == "/*":
                block = true; i += 2; continue
            if i + 1 < len(s) and s[i:i+2] == "//":
                break
            t.append(s[i])
        i += 1
    if not block and t:
        ans.append(join(t)); t.clear()
return ans
```

The invariant is that `t` holds exactly the code characters emitted since the last flush and `block` tells whether the scan position is inside a block comment. Because the checks happen in reading order, the first opener wins: a `//` inside a block is skipped as ordinary characters, and `/*` inside either comment kind is ignored. Because `t` persists while `block` is true, code from before and after a multi-line comment is concatenated into a single line, and because a line is flushed only outside a block, no partial line escapes. Inside a block, `/*/` does not close: the opener consumes `/*`, leaving `/` as an ordinary character.

## Complexity

- **Time:** $O(N)$ - each character is examined once and skipped at most as part of one two-character token.
- **Space:** $O(L)$ - the pending buffer plus the output, where $L$ is the longest resulting line.

## Edge cases

- A line that ends inside a block comment: nothing is flushed, and the buffer continues on the next line.
- A line that becomes empty after stripping: dropped, since every returned line must be non-empty.
- `/*/` does not terminate a block; only a later `*/` does.
- `*/` outside a block is ordinary code.
- `//` after a closing `*/` on the same line still starts a line comment.
- An entirely commented-out program returns an empty list.
