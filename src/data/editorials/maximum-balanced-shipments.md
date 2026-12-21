Parcels sit in a line with weights `weight`. A shipment is a contiguous subarray that is balanced when its last parcel's weight is strictly less than the maximum weight inside the shipment. Choose non-overlapping shipments to maximize their count; parcels may be left unshipped. With `n` up to $10^5$, interval DP or trying all segmentations is the trap - one greedy sweep suffices.

## The key observation

A shipment is balanced exactly when some earlier parcel inside it is strictly heavier than the last one. So after any cut point, the earliest legal closing position is the first index whose weight drops below the running maximum of the current segment - and closing there is never worse than closing later, because it leaves a longer suffix for the remaining shipments.

## Approach

- Keep `ans` (shipments counted) and `mx` (maximum weight in the current, not-yet-closed segment), both starting at `0`.
- Sweep left to right, updating `mx = max(mx, x)` as each weight arrives.
- When `x < mx`, the segment since the last reset ends at `x` and its maximum is `mx > x`, so it is a balanced shipment: increment `ans` and reset `mx = 0` so the next segment starts fresh at the following parcel.
- Return `ans`.

```text
ans = 0
mx = 0
for x in weight:
    mx = max(mx, x)
    if x < mx:
        ans += 1
        mx = 0
return ans
```

The reset to `0` is what makes the sweep greedy without bookkeeping: `mx` at the cut is precisely the maximum of the closed segment (every weight since the previous reset passed through it), and starting the next segment from zero means the earlier maximum can never authorize a later shipment. For optimality, compare against any optimal solution. Its first shipment ends at some index `e`; at `e` the last weight is below the segment maximum, which is at most the prefix maximum, so the greedy would have cut at some `g <= e`. The greedy shipment `[0..g]` is valid, and replacing the optimal first shipment with it leaves the suffix from `g + 1`, at least as long as the optimal's suffix from `e + 1`, so the remaining count is at least as large. Induction on the suffix gives the same cut at every step, so the greedy count is maximum.

## Complexity

- **Time:** $O(n)$ - one pass, constant work per parcel.
- **Space:** $O(1)$.

## Edge cases

- Strictly increasing weights: `x < mx` never fires, answer `0`.
- Equal weights never balance a shipment: the comparison is strict, so `[4, 4]` gives `0`.
- Single-parcel "shipments" are never balanced: the last parcel is its own maximum.
- Strictly decreasing weights like `[5, 4, 3, 2]`: cuts at `4` and `2`, giving `2` shipments `[5, 4]` and `[3, 2]`.
- A heavy parcel followed by a light one always closes a shipment immediately at the light one.
