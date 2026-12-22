For every window of size `k` over `nums`, output the maximum. With large inputs, recomputing each window's maximum is `O(nk)` - the naive trap. A monotonic deque keeps, in decreasing order, only the indices that can still become a maximum, giving `O(n)` total.

## The key observation

When a new value `x` enters the window, every older value `<= x` can be discarded forever: any window containing the older one also contains `x`, which is at least as large and survives longer. What remains is a decreasing sequence of candidates, whose front is the current window maximum.

## Approach

Store indices in a deque:

- Drop the front when it has left the window: `i - q[0] + 1 > k`.
- Pop the back while its value is `<= nums[i]` - those indices are dominated.
- Push `i`.
- Once the window is full (`i >= k - 1`), the front is the maximum; append `nums[q[0]]`.

```text
q = empty deque
ans = []
for i, x in enumerate(nums):
    if q and i - q[0] + 1 > k: q.popleft()
    while q and nums[q[-1]] <= x: q.pop()
    q.append(i)
    if i >= k - 1: ans.append(nums[q[0]])
return ans
```

Invariant: after processing `i`, the deque holds indices from the current window in increasing index order with strictly decreasing values. Dropping the expired front restores the window bound; popping dominated backs preserves the decreasing order; therefore the front is the largest value still in the window. Each index enters and leaves once, and a popped index can never be needed again: it is dominated by a newer, larger value in every future window that could contain it.

## Complexity

- **Time:** `O(n)` - each index is pushed once and popped at most once.
- **Space:** `O(k)` for the deque, plus `O(n - k + 1)` for the output.

## Edge cases

- `k = 1`: every element is its own window maximum; the deque holds one index at a time.
- `k = n`: a single window, one maximum in the output.
- Empty `nums`: returns `[]`.
- Equal values: `<=` pops the older equal value; the newer one is kept, which is correct and extends its lifetime in the window.
- Strictly decreasing input: nothing is popped and the deque grows to `k`.
