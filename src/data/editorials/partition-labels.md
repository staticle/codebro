Split `s` into as many contiguous parts as possible such that no letter occurs in two different parts. The naive trap is cutting at the first point where a repeat appears, or backtracking over all cut positions - `"abab"` looks splittable after `"ab"`, but both letters reappear, so it must stay one part. The constraint that decides a cut is the *last* occurrence: after position `i` we may cut exactly when every letter seen since the current part started has its last occurrence at or before `i`.

## Approach

1. Record `last[c]`, the final index of each letter.
2. Scan left to right keeping `j`, the start of the current part, and `mx`, the farthest last occurrence seen in it.
3. For each `i` and letter `c`, update `mx = max(mx, last[c])`. When `i == mx`, the part is closed: append `i - j + 1` and set `j = i + 1`.

```text
last = {c: final index of c in s}
mx = 0
j = 0
ans = []
for i, c in enumerate(s):
    mx = max(mx, last[c])
    if mx == i:
        ans.append(i - j + 1)
        j = i + 1
return ans
```

The invariant is that `mx` is the maximum last occurrence over all letters in `s[j..i]`. If `i == mx`, every letter of the current part has its final occurrence inside the part, so no letter crosses the boundary and the cut is valid. If `i < mx`, the letter achieving `mx` appears again later, so *no* valid partition can cut at `i` - the cut is forced. The greedy therefore cuts at every earliest possible boundary, producing minimal closed segments, and any valid partition must contain each of these boundaries; hence it yields the maximum number of parts. The final scan always ends with `mx == n - 1`, so the last part is appended too.

## Complexity

- **Time:** `O(n)` - one pass to build `last`, one pass to cut.
- **Space:** `O(1)` for a fixed 26-letter alphabet (`O(k)` for `k` distinct letters).

## Edge cases

- Single character: `[1]`.
- All letters distinct: every part has size 1.
- All letters equal: one part of size `n`.
- Interleaved repeats (`"ababcc"`): `[4, 2]`.
- A letter reappearing after an apparent boundary extends the part.
- Already grouped input: each group is returned as-is.
