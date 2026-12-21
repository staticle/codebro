For each length $\ell$ from 1 to $n$ we need the largest possible minimum among all subarrays of length $\ell$. Checking every subarray is $O(n^2)$, and $n$ is $10^5$. The answer is monotone: longer windows can only have smaller best minimums, because any window of length $\ell+1$ contains a window of length $\ell$ whose minimum is at least as large.

## The key observation

Each element `nums[i]` is the minimum of exactly the windows inside its *dominance span*: the maximal interval around `i` containing only values greater than or equal to `nums[i]`. If `left[i]` and `right[i]` are the nearest strictly smaller elements on each side, the span length is `m = right[i] - left[i] - 1`, and `nums[i]` is achievable as a minimum for every length up to `m`. One monotonic stack pass computes these spans, and a suffix maximum over lengths fills the rest.

## Approach

1. Monotonic increasing stack left to right (popping `>=`) to get `left[i]`.
2. The same right to left for `right[i]`.
3. For each `i`, update `ans[m-1] = max(ans[m-1], nums[i])`.
4. Suffix maximum: `ans[i] = max(ans[i], ans[i+1])`.

```text
left[i]  = nearest index < i with nums[left] < nums[i]   (or -1)
right[i] = nearest index > i with nums[right] < nums[i]  (or n)

ans = [0] * n
for i in 0 .. n-1:
    m = right[i] - left[i] - 1
    ans[m-1] = max(ans[m-1], nums[i])
for i in n-2 down to 0:
    ans[i] = max(ans[i], ans[i+1])
```

Why both directions hold: for a window $W$ of length $\ell$ with minimum $v$ at position $i$, $W$ lies inside $i$'s span (all its elements are at least $v$, and the span is bounded by strictly smaller values), so $m \ge \ell$ and the suffix maximum at index $\ell-1$ is at least $v$ - the exact-length answer is at most the suffix maximum. Conversely, if $m \ge \ell$ for some $i$, a window of length $\ell$ inside the span can contain $i$, and every element there is at least `nums[i]`, so its minimum is at least `nums[i]` - the suffix maximum is achievable. The two bounds meet, so the suffix-max array is exactly the answer.

Equal values are handled naturally: they are not smaller, so they stay inside each other's spans, and the stack condition must pop `>=` to find the nearest *strictly* smaller boundary.

## Complexity

- **Time:** $O(n)$ - each index is pushed and popped at most once per stack pass, plus two linear scans.
- **Space:** $O(n)$ for the left, right and answer arrays.

## Edge cases

- `n = 1` returns `[nums[0]]`.
- All values equal: every length answers the same value, filled by the suffix maximum.
- Strictly increasing `[1,2,3]` gives `[3,2,1]` - each element is the minimum of its own growing suffix.
- Zeros are valid minimums; initializing the answer to 0 is safe because every query has an answer of at least 0.
- Values up to $10^9$ fit comfortably in ordinary integer types.
