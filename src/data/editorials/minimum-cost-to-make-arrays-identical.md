You are given `arr` and `brr` of equal length, a fixed price `k` for one split-and-shuffle of `arr`, and unit-price element edits. Make `arr` equal to `brr` for the least money. With `n` up to 10^5 and `k` up to 2 * 10^10 the answer does not fit in 32 bits, and the naive trap is to think the shuffle is paid per moved element or to simulate the splits. Neither is needed: the only real decision is whether to shuffle at all.

## The key observation

One split operation, paid once, can produce *any* permutation of `arr`: split into `n` singletons and reorder them freely. So there are exactly two shapes of solution:

- no shuffle: match `arr[i]` with `brr[i]` and pay `sum |arr[i] - brr[i]|`;
- one shuffle: pay `k`, then choose the best matching. For absolute differences the best matching pairs sorted with sorted, because for `a <= b` and `c <= d` pairing `a-d, b-c` can never beat `a-c, b-d`.

More than one shuffle is pointless: it costs another `k` and cannot improve on the already optimal matching.

## Approach

Compute `c1` in the original order. Sort both arrays, compute `c2 = k + sum |arr[i] - brr[i]|` on the sorted orders, and return `min(c1, c2)`.

```text
c1 = sum(|arr[i] - brr[i]| for i in 0..n-1)
sort(arr); sort(brr)
c2 = k + sum(|arr[i] - brr[i]| for i in 0..n-1)
return min(c1, c2)
```

Every strategy either never shuffles - then each element must be edited in place, costing at least `c1`, and editing in place achieves it - or shuffles at least once, paying `k` plus the elementwise cost of the final permutation, which is at least the sorted matching cost, giving at least `c2`. One shuffle achieves `c2`, so the optimum is `min(c1, c2)`.

## Complexity

- **Time:** `O(n log n)` - the two sorts dominate; the sums are linear.
- **Space:** `O(1)` beyond the input for in-place sorts (a typical sort uses `O(log n)` stack).

## Edge cases

- `k = 0`: shuffling is free, so the sorted matching always wins.
- Arrays already equal: `c1 = 0` and the answer is 0 even when `k > 0`.
- `n = 1`: sorting changes nothing; the answer is `|arr[0] - brr[0]|`.
- Negative values: only the magnitudes of the differences matter.
- Huge `k` and large values: the sums can exceed 32 bits, so use 64-bit arithmetic.
- Duplicates: the sorted matching stays optimal.
