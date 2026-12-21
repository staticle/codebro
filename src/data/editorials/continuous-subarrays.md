A subarray is continuous when every pair of its elements differs by at most 2. Counting them one by one is too slow: there are $O(n^2)$ subarrays and `n` reaches $10^5$. The useful reformulation is that the pairwise condition collapses to a single number - the spread between the maximum and the minimum.

## The key observation

For any subarray, the largest pairwise difference is exactly `max - min`, so checking all pairs is equivalent to checking `max - min <= 2`. Now fix the right end `j`. If `nums[i..j]` is continuous, every suffix `nums[k..j]` with `k >= i` is continuous too. So the continuous subarrays ending at `j` are exactly the starts `k` in `[i, j]`, where `i` is the smallest start that still works - there are `j - i + 1` of them.

## Approach

The reference keeps a sorted multiset of the current window and two pointers. For each `j`, insert `nums[j]`; while `max - min > 2`, remove `nums[i]` and advance `i`. Then add `j - i + 1` to the answer. The Python version uses a sorted list with binary search for insertion and removal; the Java, C++ and Rust versions use a `TreeMap`, `multiset` or `BTreeMap` instead - the same algorithm with a faster container.

```text
ans = 0, i = 0, window = empty sorted multiset
for j in 0..n-1:
    insert nums[j] into window
    while window.max - window.min > 2:
        remove nums[i] from window
        i += 1
    ans += j - i + 1
return ans
```

At the end of each iteration, `window` holds exactly the elements of `nums[i..j]` and satisfies `max - min <= 2`, so `[i, j]` is continuous. `i` is minimal: it was advanced only while some window `[i-1..j']` with `j' <= j` had spread greater than 2; any earlier start `k < i` gives a superset of that window, so its spread is at least as large and it is not continuous either. Hence exactly `j - i + 1` continuous subarrays end at `j`, and summing over `j` counts every continuous subarray exactly once.

## Complexity

- **Time:** $O(n \log n)$ with a balanced tree or multiset; the array-backed sorted list shifts elements, making it $O(n^2)$ in the worst case ($O(n^2)$ is the price of the simpler container). The two pointers move $O(n)$ times either way.
- **Space:** $O(n)$ for the window.

## Edge cases

- All equal values: no removals, every subarray counts, `n(n+1)/2` - this can exceed 32 bits, so the count needs 64-bit arithmetic.
- Single element: returns `1`.
- A value far from the window: the while loop may remove many elements at once.
- Duplicates stay in the multiset; removing `nums[i]` once is correct because exactly one copy leaves the window.
- Values up to $10^9$: only differences are used, so nothing overflows.
