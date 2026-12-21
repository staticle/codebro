A zigzag array alternates peaks and valleys: either every even index is a peak (`A[0] > A[1] < A[2] > ...`) or every odd index is (`A[0] < A[1] > A[2] < ...`). A move only decreases one element by one, and the array has up to 1000 elements with values up to 1000. The naive trap is to repair each violated comparison by lowering the larger side, or to simulate moves one at a time. Lowering a peak only makes its two comparisons harder, so the only useful work is lowering valleys, and each valley's cost has a closed form.

## The key observation

Fix which parity plays the valleys. Valleys are two indices apart, so no element is a valley twice and the valleys' neighbourhoods are disjoint: peaks never need to change and the costs are independent. A valley at `j` must end strictly below each existing neighbour, so it is cheapest to lower it to `min(neighbour) - 1`. That costs `max` over existing neighbours of `nums[j] - neighbour + 1`, or `0` if it already qualifies. Every zigzag array belongs to one of the two patterns, so solving both and taking the smaller total is optimal.

## Approach

- For parity `i` in `{0, 1}`, walk the indices `j = i, i+2, ...`.
- Start `d = 0`; if `j > 0`, require `d = max(d, nums[j] - nums[j-1] + 1)`; if `j < n-1`, require `d = max(d, nums[j] - nums[j+1] + 1)`.
- Add `d` to the cost of pattern `i`.
- Return `min(ans[0], ans[1])`.

```text
ans = [0, 0]
for i in 0, 1:
    for j = i; j < n; j += 2:
        d = 0
        if j > 0:     d = max(d, nums[j] - nums[j-1] + 1)
        if j < n - 1: d = max(d, nums[j] - nums[j+1] + 1)
        ans[i] += d
return min(ans[0], ans[1])
```

For a fixed pattern, the summed `d` is a lower bound on any valid solution: its valleys must end at most `min(final neighbours) - 1`, and final neighbours are at most the original ones because elements only decrease. The valleys are disjoint, so the bounds add. Lowering each valley by exactly its own `d` and leaving peaks alone achieves the bound, so the pattern's cost is exact, and the minimum over the two patterns covers every zigzag array.

## Complexity

- **Time:** `O(n)` - two linear scans.
- **Space:** `O(1)` - only the two accumulators.

## Edge cases

- `n = 1`: no neighbours, cost 0.
- `n = 2`: one element is trivially a valley for the right pattern, cost 0.
- Equal neighbours need one move: `[2,2,2]` becomes `[2,1,2]`.
- A valley at the boundary has only one neighbour to satisfy.
- The maximum cost is below `1000 * 1000`, which fits comfortably in a 32-bit integer.
