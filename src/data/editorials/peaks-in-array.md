Support up to `10^5` mixed queries on an array of up to `10^5` elements: count peaks in `nums[l..r]`, or assign `nums[index] = val`. A peak is strictly greater than both neighbors, and the endpoints of the array - or of the queried subarray - can never be peaks. Rescanning the range per query is `O(nq) = 10^10`; the trap is that the peak count is cheap to recompute but repeated far too often.

## The key observation

Whether index `i` is a peak depends only on `nums[i-1], nums[i], nums[i+1]`. A point update at `idx` can therefore only change the peak status of `idx-1`, `idx` and `idx+1`. Store a 0/1 indicator per interior index and support prefix sums with a Fenwick tree: a range peak count becomes one prefix difference, and an update touches at most three indicators.

## Approach

Build a BIT over positions `1..n-2` (1-based, size `n-1`) and insert every peak. For a query `[l, r]`, the only indices that can be peaks inside it are `l+1..r-1`; when `l+1 > r-1` the answer is 0. For an update, remove the three indicators around `idx`, write the new value, and re-add them.

```text
tree = BIT(n - 1)

update(i, delta):
    if i <= 0 or i >= n - 1: return
    if nums[i-1] < nums[i] and nums[i] > nums[i+1]:
        tree.add(i, delta)

for i in 1 .. n-2: update(i, +1)

for q in queries:
    if q[0] == 1:
        l = q[1] + 1; r = q[2] - 1
        if l > r: append 0
        else: append tree.sum(r) - tree.sum(l - 1)
    else:
        idx = q[1]; val = q[2]
        for i in idx-1 .. idx+1: update(i, -1)
        nums[idx] = val
        for i in idx-1 .. idx+1: update(i, +1)
```

The invariant is that the BIT holds a 1 exactly at each interior index that is currently a peak. A range sum over `l+1..r-1` therefore equals the number of peaks in the subarray, because the subarray's endpoints cannot be peaks by definition. Each update removes the old indicators before mutating and re-adds the new ones after, restoring the invariant; the guard keeps index 0 and `n-1` out of the tree since they can never be peaks.

## Complexity

- **Time:** `O((n + q) log n)` - each update is `O(log n)` per touched indicator, each count query is two prefix sums.
- **Space:** `O(n)` for the tree.

## Edge cases

- Query range of length 1 or 2: no interior index, answer 0.
- Update at index 0 or `n-1`: the guard skips it, but the neighbor indicator at index 1 (or `n-2`) is still refreshed.
- Equal neighbors: `nums[i-1] == nums[i]` is not a peak, since the inequalities are strict.
- Multiple peaks are possible - `[1,3,2,4,1]` has peaks at 1 and 3 - and the BIT counts both; two adjacent indices can never both be peaks, since each would need to exceed the other.
- `n = 3`: only index 1 can ever be a peak.
