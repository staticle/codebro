You are given an array of at most 100 integers and must return the sum, over every non-empty contiguous subarray, of the square of its distinct-value count. With $n \le 100$ there are only about 5000 subarrays, so the interesting question is how cheaply each one's distinct count can be obtained. Recomputing the count from scratch for every subarray is $O(n^3)$ and wasteful: extending a subarray by one element changes its set of distinct values by at most one insertion.

## Approach

Fix the left endpoint $i$ and grow the right endpoint $j$ from $i$ to $n-1$, maintaining a set of the values seen in `nums[i..j]`. Each extension inserts `nums[j]` - a no-op if it was already present - and the set's size is then exactly the distinct count of that subarray. Add its square to the answer. Every subarray is produced exactly once by some pair $(i, j)$, so the accumulation covers all of them.

```text
ans = 0
for i from 0 to n-1:
    seen = empty set
    for j from i to n-1:
        seen.add(nums[j])
        ans += |seen| * |seen|
return ans
```

The invariant is that at the start of iteration $j$, `seen` holds exactly the set of values in `nums[i..j-1]`; after inserting `nums[j]` it holds the set for `nums[i..j]`, so the term added is precisely the square of that subarray's distinct count. Summing over all pairs $(i, j)$ therefore equals the required total, with no subarray counted twice or missed.

## Complexity

- **Time:** `O(n^2)` - two nested loops, with set insertion amortized `O(1)`; the set size only grows, never shrinks within a left endpoint.
- **Space:** `O(n)` - the set can hold at most $n$ values (the Java variant uses a fixed 101-slot array because values are at most 100).

## Edge cases

- All values equal: every subarray has distinct count 1, so the answer is just the number of subarrays, $n(n+1)/2$.
- All values distinct: the subarray `nums[i..j]` contributes $(j-i+1)^2$.
- A single element: one subarray, answer 1.
- Duplicates only reduce the count when the repeated value is already in the current window, which the set handles automatically.
- Values are bounded by 100, so a boolean array is a valid and faster substitute for a hash set.
