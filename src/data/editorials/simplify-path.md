An absolute Unix path must be reduced to its canonical form: a leading slash, single slashes between components, no trailing slash except for the root, and no `.` or `..` components left. Repeated slashes are meaningless, `.` means "stay here", `..` means "go to the parent", and anything else - including `...` and `....` - is an ordinary name.

The naive trap is to fix the string with repeated textual replacements such as removing `/./` or collapsing `/x/../`. Textual rewriting is fragile: `...` contains `..` but is a normal directory, replacements can create new patterns as they run, and `..` at the root must be ignored rather than escape the filesystem. The path also has to be processed left to right, because `..` cancels only the component that precedes it.

## The key observation

Slashes are separators, so splitting on `/` already gives the individual components; empty pieces are exactly the repeated slashes. Each component then has one of three meanings: ignore (empty or `.`), pop (`..`), or push (everything else). That is a plain stack problem.

## Approach

- Split the path on `/`.
- Keep a stack of directory names.
- For each token: skip `""` and `"."`; for `".."` pop the stack if it is non-empty (the root has no parent); otherwise push the token.
- Join the stack with single slashes and prefix `/`. An empty stack joins to `""`, so the result is the root `/`.

```text
stack = []
for token in path.split("/"):
    if token == "" or token == ".":
        continue
    if token == "..":
        if stack is not empty:
            pop
    else:
        push token
return "/" + join(stack, "/")
```

The reference solutions in Python, Java and C++ express exactly this; C++ additionally special-cases the empty stack to return `"/"`, while the others rely on the leading slash plus an empty join.

Correctness: after processing a prefix of the path, the stack holds the canonical components of that prefix, in order. A normal token appends a directory, `..` removes the last one unless already at the root, and `.` or an empty token changes nothing - which is precisely the filesystem semantics of those components. Since the input is a valid absolute path, joining the final stack with a leading slash is the canonical path: no `.`/`..` remain, separators are single, and there is no trailing slash except at the root.

## Complexity

- **Time:** `O(L)` - each character is scanned once by the split, and each token is pushed and popped at most once.
- **Space:** `O(L)` - the tokens and the stack can together hold the whole path.

## Edge cases

- `"/"` or `"/../"` - the root; pops are ignored when the stack is empty.
- `"/home//foo/"` - repeated and trailing slashes disappear.
- `"/.../a/../b"` - `...` is a normal directory, only `a` is popped.
- `"/a/../../b"` - the second `..` is ignored at the root, result `/b`.
- A path ending in `.` or `..` - handled by the same token rules, no trailing slash is emitted.
