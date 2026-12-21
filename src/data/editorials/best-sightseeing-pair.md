Maximize `values[i] + values[j] + i - j` over `i < j`. With up to `5 * 10^4` spots, the `O(n^2)` double loop is too slow. The trap is treating the pair as a sliding-window or two-pointer problem - the score is not monotone in either index. The observation that unlocks it: the expression separates into a term depending only on `i` and a term depending only on `j`.

## The key observation

Write the score as `(values[i] + i) + (values[j] - j)`. For a fixed right endpoint `j`, the best left endpoint is the one maximizing `values[i] + i` among `i < j` - a running maximum.

## Approach

One left-to-right pass:

1. Keep `mx` = the best `values[i] + i` seen so far.
2. At index `j`, the best pair ending at `j` scores `mx + values[j] - j`; update the answer.
3. Then insert `j` into the running maximum: `mx = max(mx, values[j] + j)`.

The order matters: the answer is computed before inserting `j`, so `i < j` is always respected. `mx` starts at `0`, which is safe because all values are at least `1` - the empty candidate never beats a real pair.

```text
maxScoreSightseeingPair(values):
    ans = 0
    mx = 0
    for j, x in enumerate(values):
        ans = max(ans, mx + x - j)
        mx = max(mx, x + j)
    return ans
```

Correctness: before processing `j`, `mx` is the maximum of `values[i] + i` over all `i < j` (for `j = 0` it is the neutral `0`). The candidate `mx + values[j] - j` is therefore the best score of any pair whose right endpoint is `j`. Taking the maximum over all `j` covers every pair, and every candidate corresponds to a real pair, so the result is exact.

## Complexity

- **Time:** `O(n)` - one pass with constant work per element.
- **Space:** `O(1)` - two integers.

## Edge cases

- `n = 2`: the only pair.
- All values equal: the answer is `2 * v - 1`, achieved by adjacent spots.
- The best pair may be adjacent or far apart; both are considered.
- Values are bounded by 1000, so the score fits easily in 32-bit integers.
