A binary string of length `n` starts as all zeros, and a permutation `flips` gives the positions turned from 0 to 1 one at a time (1-indexed). After step `i` exactly `i` bits are ones. Count the steps after which the ones occupy exactly the prefix `[1, i]` - the string is then prefix-aligned. With `n` up to `5 * 10^4`, the naive trap is to maintain the string and scan the first `i` positions at every step, which is `O(n^2)`.

## The key observation

After `i` flips there are exactly `i` ones, and `flips` is a permutation, so all flipped positions are distinct. Let `mx` be the largest position flipped so far. The ones are exactly `{1, ..., i}` if and only if `mx == i`: there are `i` distinct positions, all at most `mx`, so if `mx == i` they must fill `[1, i]`; conversely a prefix-aligned string has position `i` set and nothing beyond it set, forcing `mx == i`. No set or string needs to be stored - a running maximum is enough.

## Approach

The reference solution walks the permutation while tracking the maximum:

- `ans = 0`, `mx = 0`.
- For `i` from 1 to `n` with `x = flips[i - 1]`: `mx = max(mx, x)`; if `mx == i`, increment `ans`.
- Return `ans`.

```text
ans = 0; mx = 0
for i, x in enumerate(flips, start = 1):
    mx = max(mx, x)
    if mx == i: ans += 1
return ans
```

The invariant is that after processing the first `i` entries, `mx` is the maximum of the flipped set and the set has size `i`. The equivalence proved above shows the increment happens exactly at prefix-aligned steps, so `ans` counts precisely them. No step is counted twice and no aligned step is missed.

## Complexity

- **Time:** `O(n)` - one pass over the permutation with constant work per step.
- **Space:** `O(1)` extra - only two counters.

## Edge cases

- `flips = [1]`: after the only step the string is `"1"`, so the answer is 1.
- A descending permutation is prefix-aligned only at the final step (everything is ones), so the answer is 1.
- The first step is aligned only when `flips[0] == 1`.
- Intermediate maxima can stay flat for several steps without ever equaling the step index.
- The input is guaranteed to be a permutation, so the distinctness argument always holds.
