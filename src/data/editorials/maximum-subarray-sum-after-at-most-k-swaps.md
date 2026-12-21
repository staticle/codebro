We must pick a contiguous subarray and perform at most `k` swaps of any two elements to maximize its sum. With `n <= 1500`, quadratic-with-a-log-factor is the intended budget; the traps are running Kadane per start while ignoring swaps, or applying swaps one at a time per window, costing `O(n^3)` or worse.

## The key observation

For a fixed window `[l..r]`, a swap between two elements that are both inside (or both outside) changes nothing; only inside-outside swaps matter, and `t` useful swaps replace the `t` smallest inside values with the `t` largest outside values. The marginal gain of the `t`-th such swap — the `t`-th largest outside value minus the `t`-th smallest inside value — is non-increasing in `t`, so the optimal `t` can be found by binary search instead of iterating.

## Approach

Coordinate-compress the values. For each `l`, maintain two Fenwick trees keyed by compressed rank, each storing a count and a sum: `outside`, seeded with the whole array, and `inside`. Extend `r` by moving `nums[r]` from `outside` to `inside` and adding it to the running window sum. Let `inCnt` and `outCnt` be the side sizes; usable swaps are capped by `limit = min(k, inCnt, outCnt)`, since a swap needs one element on each side. If `limit == 0`, the candidate is the bare window sum. Otherwise binary search the largest `t` in `[1, limit]` with the `t`-th smallest inside value strictly below the `t`-th largest outside value (both via Fenwick kth-element descent); the candidate is `window + sumLargest(outside, t) - sumSmallest(inside, t)`, or `window` when no `t` qualifies.

```text
compress values; idx[i] = rank of nums[i]
ans = -infinity
for l in 0..n-1:
    inside = fenwick(); outside = fenwick()
    for i in 0..n-1: outside.add(idx[i], +1, nums[i])
    window = 0
    for r in l..n-1:
        outside.add(idx[r], -1, -nums[r]); inside.add(idx[r], +1, nums[r])
        window += nums[r]
        inCnt = r - l + 1; outCnt = n - inCnt
        limit = min(k, inCnt, outCnt)
        if limit == 0: ans = max(ans, window); continue
        t = largest x in [1, limit] with kth-smallest(inside, x) < kth-largest(outside, x), else 0
        cand = window + (t > 0 ? sumLargest(outside, t) - sumSmallest(inside, t) : 0)
        ans = max(ans, cand)
return ans
```

Correctness: any array reachable with `t` swaps differs from the original only by `t` inside-outside exchanges, and for a fixed window the best such exchanges pair the `t` smallest inside values with the `t` largest outside values — any other pairing only reduces the gain. Marginal gains are non-increasing, so binary search finds the largest `t` with positive marginal gain, and the candidate sums exactly those gains; `sumLargest(tree, t)` is the tree total minus `sumSmallest(tree, total - t)`. Enumerating all `(l, r)` covers every subarray, and any swap plan for a window is dominated by the best plan for that window.

## Complexity

- **Time:** `O(n^2 log^2 n)` — per window, a `log n`-step binary search with `O(log n)` Fenwick queries; seeding each `l` costs `O(n log n)`.
- **Space:** `O(n)` for the two trees.

## Edge cases

- `k = 0`: the `limit == 0` path reduces to the plain maximum subarray sum.
- A window touching an array end: `outCnt = 0`, so no swap is possible.
- All values equal: the strict `<` never holds, so `t = 0` and bare window sums decide.
- Negative values: single-element windows are always candidates; `ans` starts at negative infinity.
- `k >= n`: `limit` still caps at `min(inCnt, outCnt)`.
- Duplicates: compression is by value rank; equal values give zero gain and the strict comparison rejects them.
