Each pick lowers every still-unselected child's happiness by one, floored at zero, and we make exactly `k` picks. The naive trap is simulating those decrements over all remaining children every turn, which is `O(nk)` and reaches `4 * 10^10` at the limits - or assuming the order of picks does not matter when it clearly does. The key is that a child picked on turn `t` (0-indexed) has been decremented exactly `t` times, so its contribution is `max(happiness - t, 0)` regardless of who else was picked.

## Approach

Sort `happiness` descending. Select the first `k` children in that order and sum `max(h[i] - i, 0)` for `i = 0..k-1`. The subtraction is the number of earlier picks, and the clamp reflects that happiness never goes below zero.

```text
sort happiness descending
ans = 0
for i in 0..k-1:
    ans += max(happiness[i] - i, 0)
return ans
```

Two exchange arguments justify this. First, the decrements applied to unselected children depend only on how many turns have passed, not on which child was taken, so replacing a selected child with an unselected one of higher happiness never hurts; the optimal set is the top `k`. Second, among that set, contributions `max(h - t, 0)` are non-increasing in the pick time `t`, so assigning larger values to earlier turns - by swapping any inversion - never decreases the sum. Sorting descending realizes both choices simultaneously, so the computed sum is optimal.

## Complexity

- **Time:** `O(n log n)` for the sort, then `O(k)` for the sum.
- **Space:** `O(1)` extra when sorting in place.

## Edge cases

- `k = n`: every child is picked, and late picks may contribute zero.
- `k = 1`: the answer is simply the maximum happiness.
- Many small values: terms become negative and are clamped to `0`, not subtracted.
- Duplicates are fine - any order among equal values gives the same sum.
- The sum can reach about `2 * 10^13`, so it needs 64-bit arithmetic (the Java solution returns `long`).
