`n` people queue for tickets; the person at the front buys exactly one ticket per second and rejoins the back if they still want more. Person `k` finishes after buying their `tickets[k]`-th ticket - return the elapsed seconds at that moment. With `n, tickets[i] <= 100` a full queue simulation fits, but it is the trap: the bookkeeping of who leaves and who rotates is easy to get wrong, and the process hides a closed form.

## The key observation

Every person at index `i <= k` gets a turn in each of the first `tickets[k]` rounds, so they can buy at most `tickets[k]` tickets before person `k` is done. Every person at index `i > k` is behind `k`, so they miss the final round and can buy at most `tickets[k] - 1`. Person `i` actually buys the smaller of their own demand and that cap. The answer is simply the total number of purchases, since each purchase costs exactly one second and nothing else takes time.

## Approach

One pass over the array, accumulating `min(tickets[i], cap)` where the cap is `tickets[k]` for `i <= k` and `tickets[k] - 1` afterwards.

```text
ans = 0
for i from 0 to n - 1:
    cap = tickets[k] if i <= k else tickets[k] - 1
    ans += min(tickets[i], cap)
return ans
```

Person `i` buys once per round while they still want tickets and the round reaches them. There are `tickets[k] - 1` complete rounds before `k`'s last turn, in which everyone still wanting tickets buys, plus a final round that serves only indices `0..k`. So person `i` buys `min(tickets[i], tickets[k])` times when `i <= k` and `min(tickets[i], tickets[k] - 1)` times when `i > k`. Summing these counts gives the number of seconds elapsed, because every second corresponds to exactly one purchase. The formula also handles people who run out early: `min` stops them at their own demand.

## Complexity

- **Time:** `O(n)` - a single pass over `tickets`.
- **Space:** `O(1)` - only the running sum.

## Edge cases

- `k = 0`: everyone behind the first person is capped at `tickets[0] - 1`; `[5,1,1,1]` gives `5 + 3 = 8`.
- `tickets[k] = 1`: nobody behind `k` contributes; the answer is `k + 1`.
- `k = n - 1`: the last person has no one behind them, so every cap is `tickets[k]`.
- All tickets equal: `n * tickets[k]` minus the people after `k` who lose their last turn.
- A person with fewer tickets than `k` leaves the queue early and is capped by their own count.
