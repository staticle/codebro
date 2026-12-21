Given a string `s` and a pattern `p` containing exactly one `'*'`, decide whether `p` can be turned into a substring of `s` by replacing the star with any sequence of characters, including none. Both strings are at most 50 characters, so almost anything passes, but the natural traps are still worth avoiding: building a regex from `p` invites escaping bugs and backtracking, and trying every possible replacement length re-does the same comparisons. The structure of `p` is much simpler than a general wildcard pattern - exactly one star - so one ordered pair of searches is enough.

## Approach

Splitting on the star gives `p = A + "*" + B`, where either part may be empty. The star can absorb anything, so the question is whether `A` and `B` occur in `s` in that order without overlapping.

Greedily match each part as early as possible, moving a cursor `i` forward:

- Find the first occurrence of `A` at or after position 0. If it is missing, return false; otherwise set `i` to the end of that occurrence.
- Find the first occurrence of `B` at or after `i`. If it is missing, return false.

Empty parts are found trivially at the cursor and do not move it, which handles stars at the start or end.

```text
i = 0
for part in p.split("*"):
    j = s.find(part, i)
    if j == -1:
        return false
    i = j + len(part)
return true
```

Matching `A` as early as possible is optimal: a later occurrence of `A` ends no earlier, so it leaves a suffix no larger for `B`. The invariant after each part is that every earlier part has been matched in order, ending at or before `i`, and `i` is the earliest position where they could all end. For the last part this means the prefix and suffix of `p` are embedded in order in `s`, exactly the condition for the star to expand into the gap between them - which may be empty, since `B` only has to start at `i`.

## Complexity

- **Time:** `O(|s| * |p|)` worst case - at most two parts, each searched once from a cursor that never moves backward (with a linear-time substring search this is `O(|s| + |p|)`).
- **Space:** `O(|p|)` for the split parts; `O(1)` auxiliary otherwise.

## Edge cases

- `p == "*"`: both parts are empty and the answer is true.
- Star at the start (`"*k"`) or the end (`"u*"`): only one part does real work.
- Parts that would have to overlap, e.g. `s = "a"`, `p = "a*a"`: the cursor starts after the first `a`, so the second is not found - correctly false.
- Repeated characters, e.g. `s = "aaa"`, `p = "aa*aa"`: greedy takes the first `"aa"`, and only one `a` remains, so it returns false.
- `A` or `B` longer than `s`: the search simply fails.
- The star replacing the whole middle: `s = "leetcode"`, `p = "ee*e"` matches `"ee"` at 1 and `"e"` later.
