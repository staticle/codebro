You are given an integer array `nums` of length up to 500 with values in $[-10^5, 10^5]$. A subarray is **centered** when its sum equals at least one of its own elements, and you must count the centered subarrays. The trap is the negatives: prefix sums are not monotone, so the two-pointer and prefix-frequency tricks for subarray-sum problems cannot prune anything, and recomputing the sum for every pair would be cubic. With `n <= 500`, an explicit quadratic scan with incremental state is the intended shape.

## Approach

Fix the left end `i` and extend the right end `j`, maintaining two things incrementally: the running sum `s` of `nums[i..j]` and a set `st` of the values appearing in that window. The subarray is centered exactly when `s` is a member of `st`. Both updates are constant-time per step, so all subarrays are tested within the quadratic budget.

```text
ans = 0
for i in 0 .. n-1:
    st = {}
    s = 0
    for j in i .. n-1:
        s += nums[j]
        st.add(nums[j])
        if s in st:
            ans += 1
return ans
```

Correctness: the loops enumerate every subarray exactly once, as a pair `(i, j)` with `i <= j`. At each step the invariant holds that `st` contains precisely the values of `nums[i..j]` and `s` equals their sum, because every extension adds one element to both. Membership `s in st` is therefore exactly the centered condition for that subarray, and the count increments once per centered subarray with no double counting: a subarray is tested only at its own `(i, j)`, and the set is rebuilt fresh for each left end, so no value from a previous window leaks in.

## Complexity

- **Time:** $O(n^2)$ hash-set operations, fine for `n <= 500`.
- **Space:** $O(n)$ for the set of window values.

## Edge cases

- Negatives change everything: `[-1, 1, 0]` answers 5 - all three singletons, `[1, 0]` (sum 1), and `[-1, 1, 0]` (sum 0).
- Zero as an element: a subarray summing to 0 is centered whenever any element is 0.
- Single-element subarrays are always centered, since the sum equals the element.
- Duplicates are harmless; the set deduplicates them.
- All-negative arrays: `[2, -3]` answers 2, only the singletons.
