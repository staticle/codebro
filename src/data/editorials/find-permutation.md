A string `s` of `n-1` characters, each `I` or `D`, describes a permutation of `1..n`: `I` means the next value is larger, `D` means smaller. Among all matching permutations, return the lexicographically smallest. The length can be $10^5$, so generating permutations is out, and a local greedy that ignores upcoming `D`s fails: for `"DD"` the first value cannot be 1 or 2.

## The key observation

Look at maximal runs of consecutive `D`s. A run of `L` `D`s forces `L+1` values to be strictly decreasing, so if `q` is the smallest unused value, the first position of the block is at least `q+L`. Choosing exactly `q+L` is the smallest legal first value, and then the next position needs `L` decreasing values below it, so the smallest is `q+L-1`, and so on down to `q`. The whole block is therefore the next `L+1` unused values in descending order.

## Approach

- Start with the identity permutation `[1, 2, ..., n]`.
- Walk `i` from 0. For each `i`, find `j`, the first index at or after `i` where `s[j]` is not `D` (or `n`).
- Reverse the slice `ans[i..j]`; a run of `L = j - i` `D`s becomes `j+1, j, ..., i+1`.
- Advance `i` to `max(i+1, j)`: past the run, or by one when `s[i]` is `I` (the reversal is then a no-op).

```text
n = len(s)
ans = [1, 2, ..., n+1]
i = 0
while i < n:
    j = i
    while j < n and s[j] == 'D':
        j += 1
    reverse ans[i..j]
    i = max(i + 1, j)
return ans
```

Process the pattern left to right. When `s[i]` is `I`, position `i` can keep the smallest unused value, which is optimal because every other unused value is larger. When a `D`-run spans `i..j-1`, positions `i..j` must be strictly decreasing, so they need `L+1` distinct values; with `q` as the smallest unused value, the first position is at least `q+L`, and `q+L` is achievable. Given that choice, the same argument applied to the remaining `L` positions forces `q+L-1`, then `q+L-2`, down to `q`. The reversal assigns exactly this block, so it is lexicographically minimal position by position. The `I` at `j` then leaves `q`, now the smallest unused value, in place, and the untouched values after it are all larger. Inductively each block is minimal given the previous ones, so the whole permutation is lexicographically smallest.

## Complexity

- **Time:** `O(n)` - each index is scanned once, and the reversed blocks are disjoint.
- **Space:** `O(n)` - the permutation itself, plus `O(n)` for a slice copy in languages that copy.

## Edge cases

- `s = "I"`: `[1, 2]`.
- `s = "D"`: `[2, 1]`.
- All `I`: the identity permutation.
- All `D`: the full descending permutation.
- `s = "DI"`: `[2, 1, 3]`.
- A single character and long runs of `D`s are handled by the same loop.
