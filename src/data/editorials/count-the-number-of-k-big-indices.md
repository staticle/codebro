An index `i` is k-big when at least `k` strictly smaller values occur to its left and at least `k` strictly smaller values occur to its right. Count such indices. With $n \le 10^5$, checking both sides for every index is $O(n^2)$; the useful extra structure is that every value is between `1` and `n`, so values can be used directly as Fenwick-tree indices.

## The key observation

For a fixed index, only two counts matter: how many values smaller than `nums[i]` are on the left, and how many are on the right. Equal values do not count, which means the queries must ask for values at most `nums[i] - 1`, not at most `nums[i]`.

Maintain the left and right sides as two multisets while sweeping left to right. A Fenwick tree over values supports adding or removing one value and querying how many values are at most a bound in $O(\log n)$.

## Approach

Initialize `tree2` with every value in `nums`, and leave `tree1` empty. Then for each value `v`:

1. Remove `v` from `tree2`, since the current index must not count itself on the right.
2. Query both trees for the number of values at most `v - 1`. If both are at least `k`, increment the answer.
3. Add `v` to `tree1`, making it part of the left side for later indices.

```text
tree1 = Fenwick(n)
tree2 = Fenwick(n)
for v in nums:
    tree2.add(v, 1)
ans = 0
for v in nums:
    tree2.add(v, -1)
    if tree1.sum(v - 1) >= k and tree2.sum(v - 1) >= k:
        ans += 1
    tree1.add(v, 1)
return ans
```

At the start of the iteration for index `i`, `tree1` contains exactly the values at indices below `i`, while `tree2` contains exactly the values at indices above `i` - the removal of the current value is what preserves the second invariant. A Fenwick prefix query at `v - 1` therefore counts precisely the strictly smaller values on that side. The test is exactly the definition of k-big, and every index is tested once. Values equal to `v` are excluded by the `v - 1` bound.

## Complexity

- **Time:** $O(n \log n)$ - two updates and two prefix queries per index.
- **Space:** $O(n)$ - two Fenwick arrays of size $n + 1$.

## Edge cases

- `k` larger than the number of smaller values on either side: the index is not counted.
- Duplicate values: they do not help each other, because the query excludes equality.
- The first or last index: one side has no elements, so it cannot be k-big for `k >= 1`.
- `k = 1`: only indices with a smaller value on both sides count.
- `n = 1`: no index can qualify, so the answer is `0`.
- Values already bounded by `n`: no coordinate compression is needed, and `v - 1` may be `0`, for which a prefix query correctly returns `0`.
