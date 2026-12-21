Houses stand in a row, each painted a color. Return the largest distance between two houses whose colors differ. With `n <= 100` the naive trap is a double loop over all pairs - it passes, but it misses the structure that makes the answer `O(n)` and is exactly the kind of pair scan that fails when the bounds grow.

## The key observation

An optimal pair always involves one of the two ends of the row. Take any valid pair `(i, j)` with `i < j`. If the color at `j` differs from the color at house `0`, then `(0, j)` is valid and at least as far apart. If not, then `colors[i]` must differ from the color at house `0` (the pair's colors differ), so `(i, n-1)` is valid and at least as far apart. Either way, some pair using house `0` or house `n-1` is at least as good - so only endpoint pairs matter. If the two endpoints already differ, the answer is simply `n - 1`.

## Approach

When `colors[0] == colors[n-1]`, find the first house from the left whose color differs from `colors[0]` (call it `i`) and the last such house from the right (call it `j`). The best endpoint pairs are `(i, n-1)` and `(0, j)`, with distances `n-1-i` and `j`; return the larger.

```text
n = length(colors)
if colors[0] != colors[n-1]:
    return n - 1
i = 1
while colors[i] == colors[0]:
    i += 1
j = n - 2
while colors[j] == colors[0]:
    j -= 1
return max(n - 1 - i, j)
```

Both loops terminate: some house has a different color (the tests guarantee at least two colors), and in this branch neither endpoint has it, so the differing house lies strictly inside and is reached before either scan can leave the array. The candidate distances are realized by valid pairs: `colors[i] != colors[0]` so `(i, n-1)` is valid, and `colors[j] != colors[0]` so `(0, j)` is valid. By the observation above no valid pair is farther than the best endpoint pair, so the maximum of the two is exact.

## Complexity

- **Time:** `O(n)` - each scan moves monotonically and together they touch each house at most once.
- **Space:** `O(1)`.

## Edge cases

- `n = 2`: the endpoints differ (two colors are guaranteed), so it returns `1`.
- Endpoints differ: immediate `n - 1`, no scans.
- Only the last house has a different color: `i = j = n-1`, answer `max(0, n-1) = n-1`.
- A differing house in the middle, e.g. `[1,1,6,1,1,1]`: `i = j = 2`, answer `max(3, 2) = 3`.
- Many colors with equal endpoints: the two scans find the extreme non-endpoint colors, which is sufficient by the exchange argument.
