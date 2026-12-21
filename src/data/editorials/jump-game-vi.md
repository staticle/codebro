Starting at index 0, jump forward between 1 and `k` positions at a time until reaching the last index, collecting the value of every visited index; maximize the collected sum. Values may be negative, so the path is not simply the largest values: you may be forced through a bad index, and a locally attractive jump can strand you before a cheaper stretch. The natural DP is `f[i] = nums[i] + max(f[i-k..i-1])`, but evaluating that window naively is $O(nk)$, too slow for $10^5$ of each. The reference makes each window maximum $O(1)$ amortized with a monotonic deque.

## The key observation

The DP only ever asks for the maximum `f` over the last `k` indices. As `i` advances, indices enter at the back and expire from the front, so a double-ended queue holding indices with strictly decreasing `f` values keeps the current maximum at its front. When a new index arrives, any older index with an `f` no larger than the new one is dominated: it expires earlier and is never better, so it is popped from the back. Expired indices (more than `k` behind `i`) are popped from the front.

## Approach

Initialize `f[0] = nums[0]` through the loop itself: the deque starts with index 0 and `f[0]` is 0 before processing, so `f[0] = nums[0] + 0`. For each `i`, drop the front if `i - front > k`, set `f[i] = nums[i] + f[front]`, pop the back while its `f` is at most `f[i]`, then push `i`. Return `f[n-1]`.

```text
f = [0] * n
q = deque([0])
for i in 0..n-1:
    if i - q.front > k:
        q.pop_front()
    f[i] = nums[i] + f[q.front]
    while q not empty and f[q.back] <= f[i]:
        q.pop_back()
    q.push_back(i)
return f[n-1]
```

## Correctness

Invariant: after processing `i`, the deque holds a subset of indices in `[max(0, i-k+1), i]`, in increasing order, with strictly decreasing `f`, and its front is the index of the maximum `f` in that window. Expiring indices are removed by the front check; when index `i` is pushed, every popped index has `f` at most `f[i]` and is older, so it can never be the maximum while both are in any future window, which preserves the maximum property. Therefore `f[i] = nums[i] + max(f[i-k..i-1])` exactly, and by induction over `i` (the base `f[0] = nums[0]` is the only score reaching index 0) `f[i]` is the maximum score of any path ending at `i`. In particular `f[n-1]` is the answer.

## Complexity

- **Time:** $O(n)$ - each index is pushed once and popped at most once, so the inner loops total $O(n)$.
- **Space:** $O(n)$ for `f` and $O(k)$ for the deque.

## Edge cases

- `n = 1`: the loop returns `nums[0]`, the only visited index.
- `k = 1`: no choice ever, so the answer is the sum of the whole array, even when negative.
- `k >= n - 1`: every index is reachable from 0, and the DP still explores the best chain of intermediate values rather than jumping straight to the end.
- All values negative: every jump adds a negative value, so the DP picks the least damaging chain within range; the deque's maximum is simply the least negative candidate.
- Ties in `f`: popping on `<=` keeps the newer index, which stays in future windows longer, so no optimal continuation is lost.
