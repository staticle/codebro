The rank of an element is its position among the distinct values: the smallest value gets 1, equal values share a rank, and ranks are as small as possible. The naive trap is to sort `(value, index)` pairs and increment a counter whenever the value changes - that works, but it is easy to get wrong: ranking by position in the sorted array (instead of among distinct values) skips ranks after duplicates, and starting the counter at 0 or forgetting the duplicate check both produce off-by-one results. The empty array and negative values are the other common slips.

## Approach

The reference reduces the problem to a lookup. Build `t`, the sorted list of distinct values of `arr` (sort a copy, then erase duplicates). In `t`, the rank of `x` is exactly the number of values that are less than or equal to `x`, because `t` is strictly increasing and starts at the smallest value. That count is the insertion point just past the last element `<= x`, which `bisect_right` (Python) and `upper_bound` (C++) return directly.

Step by step:

1. Copy `arr` into `t` and sort it.
2. Remove duplicates from `t`, keeping one copy of each value.
3. For each element `x` of the original array, compute `upper_bound(t, x)` and append it to the result.
4. Return the result in the original order.

```text
t = sorted distinct values of arr
ranks = []
for x in arr:
    ranks.append(upper_bound(t, x))   # index past the last value <= x
return ranks
```

After deduplication `t` is strictly increasing, so its indices are exactly `1..k` when 1-based; `upper_bound(t, x)` returns the count of elements `<= x`, which is the number of distinct values up to `x`. That count is 1 for the smallest distinct value, grows by exactly 1 at each new distinct value, and is identical for equal `x` - precisely the three rank rules (starts at 1, preserves order, ties share a rank, and no rank is skipped).

## Complexity

- **Time:** `O(n log n)` - sorting dominates; each of the `n` binary searches costs `O(log n)`.
- **Space:** `O(n)` - the sorted distinct list and the output array.

## Edge cases

- Empty array: `t` is empty and the result is `[]`.
- All elements equal: `[100, 100, 100]` becomes `[1, 1, 1]`.
- Duplicates mixed with distinct values: duplicates share a rank and no rank is skipped.
- Negative values: sorting handles them; no assumption of positivity is made.
- Values up to $10^9$: only comparisons are used, no indexing by value.
