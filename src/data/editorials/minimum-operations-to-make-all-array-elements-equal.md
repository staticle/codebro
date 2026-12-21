For each query `x` we must make every element equal to `x` using unit increments and decrements, and the array resets between queries. For a fixed target the cheapest strategy is forced: element `a` costs exactly `|a - x|`, so `answer(x) = sum |nums[i] - x|`. There is no clever choice to make - the only problem is speed. `n` and `m` reach `10^5`, so recomputing the sum per query is `10^10` operations, far too slow. (Answering with the median would be wrong here: `x` is given, not free.)

## Approach

Sort `nums` once and build prefix sums `s`, where `s[i]` is the sum of the first `i` elements. For a query `x`, split the sorted array at `x`:

- Elements `> x`: let `i` be the first index with `nums[i] > x` (`bisect_left(nums, x + 1)`). There are `n - i` of them, summing to `s[n] - s[i]`, and each must shrink by `nums[j] - x`, costing `(s[n] - s[i]) - (n - i) * x`.
- Elements `< x`: let `j` be the first index with `nums[j] >= x` (`bisect_left(nums, x)`). Their cost is `x * j - s[j]`.
- Elements `== x` lie between `j` and `i` and cost nothing.

```text
sort nums
s[0] = 0
for i in 0..n-1:
    s[i + 1] = s[i] + nums[i]
for x in queries:
    i = lower_bound(nums, x + 1)      // first index > x
    t = (s[n] - s[i]) - (n - i) * x
    j = lower_bound(nums, x)         // first index >= x
    t += x * j - s[j]
    answer.push(t)
```

Since the array is sorted, the indices `j` and `i` really do separate the values below, equal to and above `x`, and the two sums add each absolute difference exactly once: `x - a` for the small side and `a - x` for the large side. Elements equal to `x` contribute zero either way. Queries are independent because the array is reset, so answering each with the closed form is exact.

## Complexity

- **Time:** `O(n log n + m log n)` - one sort, then two binary searches and `O(1)` arithmetic per query.
- **Space:** `O(n)` for the prefix sums (plus the output).

## Edge cases

- `n = 1`: every query costs 0 - the single element is just moved to `x`.
- `x` below every element: `j = i = 0`, only the decrement term applies.
- `x` above every element: `j = i = n`, only the increment term applies.
- Duplicates of `x`: excluded from both sums, still cost 0.
- All elements equal: all queries cost `n * |a - x|` through the same formula.
- Values up to `10^9` and `n = 10^5`: totals reach `10^14`, so use 64-bit integers (JavaScript numbers stay exact below `2^53`).
