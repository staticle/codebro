The log is a list of folder operations starting from the main folder, and we must report the minimum number of operations needed to return to it - that is just the final depth of the current folder. Each `"x/"` goes one level down, `"../"` one level up (but never above the root), and `"./"` does nothing.

The naive trap is to build the actual path - a stack of folder names - and then count it. That works, but the names are irrelevant: only the depth matters, and a single integer reproduces every operation exactly.

## Approach

- Keep `depth = 0` for the main folder.
- For each entry:
- `"../"`: `depth = max(0, depth - 1)` - moving up from the root stays at the root.
- Anything starting with `'.'` (i.e. `"./"`): ignore.
- Otherwise it is a child folder: `depth += 1`. Child folders are guaranteed to exist, so no lookup is needed.
- Return `depth`, the number of upward moves needed to get back to the main folder.

```text
depth = 0
for log in logs:
    if log == "../":
        depth = max(0, depth - 1)
    else if log[0] != '.':
        depth += 1
return depth
```

The invariant after each step is that `depth` equals the nesting level of the current folder: the main folder is 0, entering a named child increases the level by one, and going to the parent decreases it by one, clamped at 0 because the root has no parent. `"./"` leaves the level unchanged and is deliberately skipped by the `'.'` test - `"../"` is handled first, so the test only needs to distinguish `"./"` from folder names. Since the level is exactly the number of parent moves needed to reach the root, returning it is the minimum operation count.

## Complexity

- **Time:** $O(n)$ - one pass over the logs.
- **Space:** $O(1)$ - a single counter, no stack or path strings.

## Edge cases

- More `"../"` than levels: stays at 0, as in `["d1/", "../", "../", "../"]` -> 0.
- Only `"./"` entries: depth stays 0.
- Only child entries: the answer is `logs.length`.
- Mixed logs: each entry is applied independently; order matters, but the counter handles it.
- Folder names are never `"."` or `".."`, so the prefix test is unambiguous.
