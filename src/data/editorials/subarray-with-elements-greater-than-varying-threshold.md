Find any subarray of length `k` whose minimum is strictly greater than `threshold / k` and return `k`, or `-1` if none exists. The array has up to `10^5` elements and `threshold` reaches `10^9`. The naive trap is testing all `O(n^2)` subarrays, or fixing each `k` and scanning window minima - both far too slow. What we actually need, for each element, is the largest contiguous block around it where it is the minimum; that block size is the only `k` worth testing for that element.

## The key observation

Fix an element `v` and let `sz` be the size of the maximal contiguous block containing it whose elements are all at least `v`. If `v > threshold / sz`, the whole block is a valid subarray: every element is at least `v`, which is itself strictly greater than `threshold / sz`. Conversely, suppose a valid subarray of length `k` exists and let `v` be its minimum. The block of elements at least `v` containing it has size `sz >= k`, so `threshold / sz <= threshold / k < v`, and the check at `v` would succeed too. So it suffices to activate elements from largest to smallest and test each component as it forms - a union-find does exactly that.

## Approach

- Initialize union-find arrays: `parent[i] = i`, `size[i] = 1`, `active[i] = false`.
- Sort the indices by `nums` value in descending order.
- For each `(v, i)` in that order:
  - If the left neighbor is active, union `i` with `i - 1`; same for the right neighbor.
  - Let `sz` be the size of `i`'s component.
  - If `v > threshold // sz`, return `sz`.
  - Mark `i` active.
- If the sweep ends, return `-1`.

```text
parent = [0..n-1]
size = [1] * n
active = [false] * n

for (v, i) in sort(zip(nums, indices), descending by v):
    if i > 0 and active[i - 1]:
        union(i, i - 1)
    if i < n - 1 and active[i + 1]:
        union(i, i + 1)
    sz = size[find(i)]
    if v > threshold // sz:
        return sz
    active[i] = true

return -1
```

The invariant is that active positions form contiguous components of elements with value at least the value currently being processed, and each component's size is maintained exactly by the union-find. A returned `sz` is always valid, because every element of the component is at least `v`, and `v > threshold // sz` with integers is equivalent to `v * sz > threshold`, i.e. `v > threshold / sz`. Completeness is the converse argument above: for any valid subarray, the last of its elements to be activated has its minimum value, and at that moment the whole subarray lies in one active component of size at least `k`, so the check on that element succeeds no later than that point.

## Complexity

- **Time:** `O(n log n)` for the sort plus `O(n α(n))` for the unions and finds.
- **Space:** `O(n)` for the union-find arrays and the sorted index list.

## Edge cases

- One element larger than `threshold`: returns 1 immediately.
- `threshold` larger than any element times any length: returns `-1`.
- All values equal: the component grows to `n`, and the check is `v > threshold // n`.
- Multiple valid answers, as in the second example: returning any of them is allowed.
- Integer division: `v > threshold // sz` is the exact test for `v > threshold / sz`, so no floating point is needed.
