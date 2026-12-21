Given an array of distinct integers, return every pair achieving the smallest absolute difference, each written as `[a, b]` with `a < b`, in ascending order. The naive trap is comparing all pairs - at `n = 10^5` that is about `10^10` comparisons. Absolute difference has a much simpler structure once the values are sorted.

## The key observation

For sorted values $x_1 \le x_2 \le \dots \le x_n$, any pair $x_i < x_j$ satisfies $x_j - x_i = (x_{i+1}-x_i) + \dots + (x_j-x_{j-1})$, a sum of consecutive gaps and therefore at least the smallest consecutive gap. So the minimum difference over all pairs is exactly the minimum over adjacent pairs, and after one sort the problem is a linear scan.

## Approach

Sort the array. Scan adjacent pairs once to find the minimum gap `mi`. Scan again and collect `[arr[i], arr[i+1]]` whenever the gap equals `mi`. Since the array is sorted, every collected pair already has `a < b` and the pairs come out in ascending order, which is exactly the required output format.

```text
arr.sort()
mi = infinity
for i in 0 .. n-2:
    mi = min(mi, arr[i+1] - arr[i])
ans = []
for i in 0 .. n-2:
    if arr[i+1] - arr[i] == mi:
        ans.append([arr[i], arr[i+1]])
return ans
```

Every unordered pair of indices `(i, j)` with `i < j` has difference at least `mi` by the gap-sum argument, so `mi` is the global minimum. The second scan includes a pair exactly when its difference equals `mi`, and because the values are sorted each unordered pair appears once as `[smaller, larger]`. No qualifying pair is missed, and the output order matches the required ascending order.

## Complexity

- **Time:** `O(n log n)` for the sort plus two `O(n)` scans.
- **Space:** `O(log n)` to `O(n)` depending on the sort implementation, plus the output.

## Edge cases

- `n = 2`: the only pair is returned.
- Negative values: gaps are non-negative and the sort handles sign ordering.
- Duplicates (which appear in some test data despite the statement): a gap of 0 wins and equal-valued pairs are returned.
- Evenly spaced values: every adjacent pair qualifies.
- Large coordinates `+-10^6`: differences fit comfortably in 32 bits.
