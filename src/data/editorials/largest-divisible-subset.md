Given a set of distinct positive integers, return a largest subset in which every pair divides one way: for any two chosen values, one is a multiple of the other. There are up to 1000 values, each as large as $2 \cdot 10^9$. The naive traps are enumerating subsets - the pairwise condition would have to be checked for every pair of every subset, over $2^n$ candidates - and picking greedily by value, which fails because a small element can block a much longer chain. The constraint that unlocks the problem is that divisibility is transitive, so a sorted chain only needs consecutive links.

## The key observation

Sort `nums`. If a chosen subsequence $v_1 < v_2 < \dots < v_m$ satisfies $v_t \mid v_{t+1}$ for every consecutive pair, then every earlier element divides every later one by transitivity, so the whole subset meets the pairwise condition. Conversely, any valid subset sorted has consecutive divisibility. The task is therefore a longest chain in a DAG: an edge $j \to i$ whenever $j < i$ and `nums[j]` divides `nums[i]`.

## Approach

Dynamic programming over the sorted array:

- `f[i] = 1` initially: the best chain length ending at `i`.
- For each `i` in order, for each `j < i` with `nums[i] % nums[j] == 0`, set `f[i] = max(f[i], f[j] + 1)`.
- Track `k`, the index with the largest `f`.

Then reconstruct by walking backwards from `k`, starting with `m = f[k]`: at each index `i <= k`, if `nums[k] % nums[i] == 0` and `f[i] == m`, append `nums[i]`, set `k = i`, and decrement `m`. The length check keeps the element on a chain of the expected size, the divisibility check keeps it valid, and the definition of `f` guarantees such a predecessor exists, so the loop runs exactly `m` times.

```text
sort(nums)
f = [1] * n
k = 0
for i in 0..n-1:
    for j in 0..i-1:
        if nums[i] % nums[j] == 0: f[i] = max(f[i], f[j] + 1)
    if f[k] < f[i]: k = i
m = f[k]
i = k
ans = []
while m > 0:
    if nums[k] % nums[i] == 0 and f[i] == m:
        ans.push(nums[i])
        k = i
        m -= 1
    i -= 1
return ans
```

By induction on `i`, `f[i]` is the length of the longest divisible chain ending at `i`: every chain ending there has a predecessor `j < i` with `nums[j] | nums[i]`, and `f[j]` is already optimal for `j`. Since `k` maximizes `f`, `f[k]` is the maximum subset size. During reconstruction, `nums[k]` always ends a chain of `m` selected elements; appending a divisor with `f[i] == m` extends it validly, and when `m` reaches 0 the selected elements form a valid subset of maximum size. Ties may yield different optimal subsets, and any is acceptable.

## Complexity

- **Time:** `O(n^2)` for the DP, plus `O(n)` for the reconstruction.
- **Space:** `O(n)` for `f` and the answer.

## Edge cases

- A single element: `f = [1]` and that element is returned.
- Powers such as `[1,2,4,8]`: every consecutive pair divides, so all four are returned.
- `[1,2,3]`: both `[1,2]` and `[1,3]` are optimal; tie-breaking by index picks one.
- Unsorted input: sorting is required, since a valid subset can appear in any input order.
- Values near $2 \cdot 10^9$: only modulo is used, so there is no overflow.
