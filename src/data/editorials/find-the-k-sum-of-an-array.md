Given an integer array and a positive `k`, consider every subsequence (order preserved, the empty one allowed) and its sum, counting equal sums once per subsequence. Return the k-th largest of those sums. With n up to 10^5 but k capped at 2000, enumerating all 2^n sums is hopeless - that is the trap - while generating only the first k sums in descending order is entirely feasible.

## The key observation

Let `mx` be the largest possible sum: take every positive element and no negative one. Any subsequence sum equals `mx` minus a loss, where each element independently contributes its absolute value to the loss exactly when it disagrees with that optimal choice - a positive element excluded, or a negative element included. So the multiset of subsequence sums is `mx` minus the multiset of subset sums of `abs(nums)`. The k-th largest original sum is therefore `mx` minus the k-th smallest subset sum of the absolute values.

## Approach

- Compute `mx` as the sum of positive elements, replacing each negative element by its absolute value.
- Sort the absolute values ascending into `a`.
- Run a min-heap of `(subset sum, index)` pairs seeded with `(0, 0)`. Pop the smallest entry `k-1` times; each pop `(s, i)` pushes two candidates:
  - `(s + a[i], i + 1)` - extend the subset with `a[i]`;
  - `(s + a[i] - a[i-1], i + 1)` when `i > 0` - swap the last chosen `a[i-1]` for `a[i]`.
- After the pops, the heap top is the k-th smallest subset sum; return `mx - top`.

```text
mx = sum(x for x in nums if x > 0)
a = sorted(abs(x) for x in nums)
heap = min-heap containing (0, 0)
repeat k-1 times:
    s, i = heap.pop()
    if i < len(a):
        heap.push((s + a[i], i + 1))
        if i > 0:
            heap.push((s + a[i] - a[i-1], i + 1))
return mx - heap.top().s
```

Every subset of indices `j1 < j2 < ... < jt` is generated exactly once by one path: start at `(0, 0)`, use swap steps to move the pointer to `j1` while keeping the sum `a[j1]`, extend to add `j2`, swap forward to `j3`, and so on. Conversely every heap entry corresponds to a real subset, so no invalid sums appear. A child never has a smaller sum than its parent because `a[i] >= a[i-1] >= 0`, which makes the heap a best-first frontier: when an entry is popped, every ungenerated sum still has an ancestor in the heap with a value no larger, so pops come out in non-decreasing order. Hence after `k-1` pops the top is the k-th smallest. Subtracting from `mx` mirrors the loss argument and yields the k-th largest original sum.

## Complexity

- **Time:** `O(n log n)` to sort plus `O(k log k)` for at most `k-1` pops, each pushing at most two entries.
- **Space:** `O(n)` for the array and `O(k)` for the heap.

## Edge cases

- `k = 1`: the loop does not run and the answer is `mx`, the empty loss.
- All elements negative: `mx = 0`, so the largest sums start at 0 (empty subsequence) and then the smallest magnitudes.
- Zeros and duplicates: equal sums are counted once per subsequence, and the heap naturally produces those multiplicities.
- Values up to 10^9 with n up to 10^5: sums need 64-bit integers.
- `k` is bounded by `min(2000, 2^n)`, so the heap stays small even when `2^n` is astronomical.
