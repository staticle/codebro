You have `n` robots; robot `i` has a charge cost and a running cost. Running `k` consecutive robots costs `max(chargeTimes) + k * sum(runningCosts)` and must stay within `budget`; return the largest feasible `k`. With `n` up to `5 * 10^4`, checking every window is `O(n^2)`. The cost of a window only grows when the window grows and only shrinks when it shrinks, which is exactly the monotonicity a two-pointer window needs - the only complication is keeping the window maximum cheaply.

## Approach

Keep a window `[l, r]` with its running-cost sum `s` and a monotonic deque of indices whose `chargeTimes` are decreasing from front to back. For each new right end `r`:

- Add `runningCosts[r]` to `s`, pop indices from the deque's back while their charge is `<= chargeTimes[r]`, then push `r`. The front is now the index of the window maximum.
- While the window cost `(r - l + 1) * s + chargeTimes[deque.front]` exceeds `budget`, drop index `l` from the window: pop the deque front if it is `l`, subtract `runningCosts[l]`, and increment `l`.
- The window is now valid; update the answer with its length.

```text
q = empty deque
ans = s = l = 0
for r in 0 .. n - 1:
    s += runningCosts[r]
    while q not empty and chargeTimes[q.back] <= chargeTimes[r]:
        q.pop_back()
    q.push_back(r)
    while q not empty and (r - l + 1) * s + chargeTimes[q.front] > budget:
        if q.front == l:
            q.pop_front()
        s -= runningCosts[l]
        l += 1
    ans = max(ans, r - l + 1)
return ans
```

The invariant is that `q` holds the indices of a decreasing sequence of charge times covering `[l, r]`, so `chargeTimes[q.front]` is the window maximum, and `s` is the sum of running costs in `[l, r]`. Shrinking the window can only decrease each term of the cost - the maximum charge is non-increasing, the sum drops and the length drops - so once the cost fits, every shorter window ending at `r` also fits. Conversely, while the cost exceeds the budget every longer window ending at `r` contains the current one and costs at least as much, so the longest valid window ending at `r` is exactly `[l, r]` when the loop stops. Taking the maximum over all `r` gives the global answer. Each index enters and leaves the deque once and `l` advances at most `n` times.

## Complexity

- **Time:** `O(n)` - every index is pushed and popped at most once, and `l` only moves forward.
- **Space:** `O(n)` for the deque in the worst case (strictly decreasing charges).

## Edge cases

- A single robot costing more than `budget`: the window is emptied (`l = r + 1`), and the answer stays `0`.
- A huge `budget`: the whole array is one window.
- Equal charge times: the `<=` pop keeps the newest index among equals, which stays in the window at least as long as any older equal, so the deque front is always the maximum of the current window.
- Large running costs: `k * sum` overflows 32 bits (`k <= 5 * 10^4`, each cost `<= 10^5`), so the reference uses 64-bit arithmetic in Java.
