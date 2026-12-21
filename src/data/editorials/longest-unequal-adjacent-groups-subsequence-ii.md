Now two picks may be adjacent in the subsequence only if their groups differ and their words have equal length with Hamming distance exactly 1. Unlike part I, consecutive array elements are not automatically compatible, and skipping a bad pair can connect distant indices - so this is a longest-path-in-a-DAG problem, not a run-length count. With `n` up to 1000 the intended solution is an `O(n^2)` DP with parent pointers; enumerating subsequences is exponential and greedy (as in part I) can fail because a locally compatible pair may block a longer chain.

## Approach

- `check(s, t)`: equal lengths and exactly one differing position.
- `f[i]` = length of the longest valid subsequence ending at index `i`, initialized to 1; `g[i]` = the previous index on that best chain, initialized to `-1`.
- For each `i`, try every `j < i`: if `groups[i] != groups[j]`, `check(words[i], words[j])` holds and `f[j] + 1` beats `f[i]`, update `f[i]` and set `g[i] = j`.
- Track the maximum `f` value. Find any index with that value, follow `g` back to `-1` collecting words, then reverse.

```text
f = [1] * n
g = [-1] * n
mx = 1
for i in 0 .. n-1:
    for j in 0 .. i-1:
        if groups[i] != groups[j] and f[i] < f[j] + 1 and check(words[i], words[j]):
            f[i] = f[j] + 1
            g[i] = j
            mx = max(mx, f[i])
start = first i with f[i] == mx
chain = []
while start >= 0:
    chain.append(words[start])
    start = g[start]
return reverse(chain)
```

The invariant is standard LIS: after processing `i`, `f[i]` is the length of the longest valid subsequence ending exactly at `i`. Every such subsequence ends with some predecessor `j < i` that is compatible with `i`, or is just `i` alone; since `f[j]` is already optimal for `j`, extending it gives the best chain through `i`. Following `g` from a maximal `f` therefore yields a real chain of that length, and no longer chain exists by the invariant. The group test is done before the Hamming test, which only serves as a short-circuit.

## Complexity

- **Time:** `O(n^2 * L)` where `L` is the maximum word length, since each pair runs a Hamming check.
- **Space:** `O(n)` for `f` and `g` plus the reconstructed answer.

## Edge cases

- `n = 1`: no pair, returns the single word.
- No compatible pair at all: `mx = 1`, returns the first word.
- Words of different lengths are never adjacent (`check` rejects them immediately).
- Hamming distance 0 (identical words) or at least 2 is rejected; only exactly 1 is allowed.
- The first index in array order with the maximal length is returned; any longest answer is accepted.
