The input is a file system flattened into lines: each line is a name, preceded by one tab per level of depth, and lines are separated by `\n`. Files are distinguished from directories by containing a dot, and the answer is the length of the longest absolute path that ends at a file - directories never count. Length means characters in the path with `/` separators, no trailing slash. The constraint that matters is that depth is encoded by tabs, not by the names, so a path must be reconstructed by nesting, not by splitting on `/`. The naive trap is materializing every full path string: it works but copies each prefix repeatedly, and it is easy to mishandle the separator or a trailing newline. A stack of lengths does the same job in one pass.

## Approach

Scan the input with one index `i` and keep a stack of the absolute lengths of the directories on the current path.

- Count leading tabs: that is the entry's depth.
- Read the name until `\n` or the end, counting its length `cur` and noting whether it contains a dot (a file).
- Pop the stack until it holds exactly `depth` directories - the entry's ancestors.
- If the stack is non-empty, add `stack.top() + 1` to `cur`: the parent path plus one separator.
- If the entry is a directory, push `cur` and continue. Otherwise it is a file and `cur` is a candidate answer.

```text
ans = 0; stk = []
i = 0
while i < len(input):
    depth = 0
    while input[i] == '\t': depth += 1; i += 1
    cur = 0; isFile = false
    while i < len(input) and input[i] != '\n':
        cur += 1
        if input[i] == '.': isFile = true
        i += 1
    i += 1
    while len(stk) > depth: stk.pop()
    if len(stk) > 0: cur += stk[-1] + 1
    if not isFile: stk.append(cur); continue
    ans = max(ans, cur)
return ans
```

The invariant is that before an entry at depth `d` is processed, the stack holds, in order, the absolute lengths of its `d` ancestor directories, each without a trailing separator. Tabs encode exactly the parent chain, so popping to size `d` restores it, and `top + 1` adds the separator. Thus `cur` is precisely the absolute path length of the entry, and taking the maximum over files (never directories) gives the answer. Entries with no file below them simply push and are never counted.

## Complexity

- **Time:** $O(n)$ - every character is inspected once, and each directory is pushed and popped at most once.
- **Space:** $O(d)$ for the stack, where $d$ is the maximum depth, at most $O(n)$.

## Edge cases

- `"a"`: no file, returns `0`.
- `"file.ext"`: a root-level file, returns `8`.
- Trailing newline: the extra increment past `\n` is harmless because the loop condition rechecks the index.
- Deep nesting: only the current ancestor chain stays on the stack.
- Names with spaces or digits: counted like any other character.
- A short file in a shallow directory versus a long file deep in the tree: the maximum wins regardless of depth.
