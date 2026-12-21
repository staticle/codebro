Pick an integer `value`, replace every element of `arr` larger than it by `value`, and minimize the absolute difference between the resulting sum and `target`; on a tie, return the smallest `value`. The answer need not appear in `arr`. The naive traps: only trying elements of `arr` (the optimal `11361` in the last example is not one), or recomputing the mutated sum for every candidate from scratch, which is `O(n * max(arr))` with both factors large enough to hurt.

## Approach

- Sort `arr` and build prefix sums `s`, where `s[i]` is the sum of the first `i` elements.
- For each candidate `value` from `0` to `max(arr)`, binary search the first index `i` with `arr[i] > value`.
- The mutated sum is `s[i] + (n - i) * value`: the small elements keep their values, and the rest become `value`.
- Track the candidate with the smallest absolute difference, updating only on a strict improvement so ties keep the smaller value.
- Return the best candidate.

```text
sort arr; build prefix sums s
ans = 0; best = infinity
for value in 0 .. max(arr):
    i = first index with arr[i] > value
    diff = abs(s[i] + (n - i) * value - target)
    if diff < best:
        best = diff; ans = value
return ans
```

Candidates above `max(arr)` need not be checked: for any such value every element is below it, so the sum is the constant total, and `max(arr)` itself is the smallest value achieving it - a larger one can never win the tie. The formula for the mutated sum is exact by the definition of `i`: indices before `i` are unchanged and the remaining `n - i` entries are clamped. Enumerating every integer in `[0, max(arr)]` covers all distinct sums, and the strict comparison implements the tie-breaking rule.

## Complexity

- **Time:** `O(n log n)` to sort plus `O(max(arr) * log n)` for the enumeration and binary searches; `max(arr) <= 10^5`, so this is fast.
- **Space:** `O(n)` for the sorted array and prefix sums.

## Edge cases

- `target` very small: `value = 0` can be optimal even though all elements are positive.
- Every element already at most `value`: the sum stops changing, which is why stopping at `max(arr)` is safe.
- Exact tie between two candidates: the smaller is kept.
- Single element `x`: the sum is `min(x, value)`, so the answer is `min(target, x)`.
- `value` equal to an element: that element is not "larger than", so it is counted unchanged - the upper-bound search handles this correctly.
