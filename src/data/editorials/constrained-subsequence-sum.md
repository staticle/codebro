Pick a non-empty subsequence of `nums` maximizing its sum, subject to every pair of consecutive chosen indices being at most `k` apart. Values may be negative and $n$ reaches $10^5$.

The naive DP is $O(nk)$: let $f[i]$ be the best sum of a valid subsequence ending at $i$, then $f[i] = nums[i] + \max(0, \max_{i-k \le j < i} f[j])$. With $k$ up to $n$ that is $10^{10}$ operations. The constraint that matters is that each state only needs the maximum $f$ over the last $k$ indices - a sliding-window maximum, which a monotonic deque maintains in amortized $O(1)$.

## Approach

Keep a deque of indices whose $f$ values decrease from front to back, so the front is always the maximum in the current window.

1. Before handling $i$, pop indices from the front that are more than `k` behind.
2. Compute $f[i] = nums[i] + \max(0, f[\text{front}])$. The $\max(0, \cdot)$ covers starting a fresh subsequence at $i$ and also discards a negative-sum prefix, which could only hurt.
3. Update the answer with $f[i]$ - it is always at least `nums[i]`, so the subsequence is non-empty.
4. Pop from the back while its $f$ is no larger than $f[i]$, then push $i$: the older index can never beat $i$ for any future window.

The reference seeds the deque with index 0 and `f[0] = 0`, so the first iteration reads the sentinel as its predecessor and produces `nums[0]`.

```text
q = deque([0])                  # f values decreasing front to back
best = -infinity
for i = 0 .. n-1:
    while i - q.front() > k: q.pop_front()
    f[i] = max(0, f[q.front()]) + nums[i]
    best = max(best, f[i])
    while q not empty and f[q.back()] <= f[i]: q.pop_back()
    q.push_back(i)
return best
```

By induction, $f[i]$ is the best valid subsequence ending exactly at $i$: such a subsequence is either the singleton $[i]$, or a valid subsequence ending at some $j$ with $i - j \le k$ followed by $i$. The formula takes the best of the second kind and clamps at zero to include the first, and the deque's front holds exactly the maximum over the live window - expired indices are removed, and a dominated back index is removed only when a newer, at-least-as-good one exists. Maximizing over $i$ covers every non-empty subsequence by its last index.

## Complexity

- **Time:** $O(n)$ amortized - each index enters and leaves the deque at most once.
- **Space:** $O(n)$ for the `f` array, $O(k)$ of it live in the deque; the C++ version stores the whole array.

## Edge cases

- All negative, `[-1,-2,-3]` with `k = 1`: every window maximum is negative, so each $f[i] = nums[i]$ and the answer is the largest single value, `-1`.
- `k = 1`: consecutive indices must differ by at most one, so the chosen indices form a contiguous block - the answer is the maximum subarray sum (Kadane).
- `k >= n`: distance never binds, so the answer is the sum of all positive values, or the maximum element if every value is negative.
- A single element: returns that element.
- Mixed signs where a negative must be crossed: `[10,-2,-10,-5,20]` with `k = 2` returns 23 by taking `-5` instead of `-10`, because `-10` sits too far from `10`.
- Zeros: harmless, and they let a subsequence bridge distance without reducing the sum.
