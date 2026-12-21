Items arrive one per day, and after every day `i` the kept items of each type inside the `w`-day window ending at day `i` must number at most `m`. With `n` up to $10^5$ and `w` unrelated to `n`, recomputing window counts by rescanning is $O(nw)$ and too slow. The naive traps are treating this as a search over keep/discard choices - there are $2^n$ of them - or checking every window after the fact instead of deciding day by day.

## The key observation

The constraint at day `i` is exactly one condition: the window $[i-w+1,\, i]$ (clipped at day 1) may contain at most `m` kept items of the arriving type. Windows ending earlier were already settled when they ended, and a decision today can never repair an earlier violation - it can only avoid creating a new one. So a single sliding tally of kept items per type over the last `w` days tells you everything you need at each day.

## Approach

Keep a map `cnt` from item type to how many items of that type are currently kept inside the window, plus a `marked` array saying whether each day's arrival was kept. On day `i`:

- First evict the item that just left the window: if `i >= w`, decrement `cnt[arrivals[i-w]]` only when that day was kept.
- Then look at today's type `x`. If `cnt[x] >= m`, keeping it would push the window to `m+1` - the arrival must be discarded, so count it. Otherwise keep it: set `marked[i] = 1` and increment `cnt[x]`.

```text
cnt = empty multiset
marked[i] = 0 for all i
ans = 0
for i, x in arrivals:
    if i >= w and marked[i - w]:
        cnt[arrivals[i - w]] -= 1
    if cnt[x] >= m:
        ans += 1
    else:
        marked[i] = 1
        cnt[x] += 1
return ans
```

Correctness is an exchange argument. Keeping an arrival whenever allowed is never worse than discarding it: a kept item only adds to its type's count inside windows containing that day, and any plan that discards what greedy keeps can be modified to keep it - if that overflows some later window, discard the latest kept item of the same type inside that window instead, which frees the same slot and never loses a keep. Greedy therefore keeps at least as many items as any feasible plan, so its discard count is minimal. The invariant `cnt[x]` = kept items of type `x` in the current window is maintained by the eviction step, so the `cnt[x] >= m` test is evaluated against the true window, and every window is checked exactly once, at its last day.

## Complexity

- **Time:** $O(n)$ - constant amortized work per day.
- **Space:** $O(n)$ for `marked`, plus $O(\min(n, \text{types}))$ for the tally.

## Edge cases

- `w = 1`: every type's window is one day, so no discard is ever forced; answer 0.
- `m = w`: a type can keep everything, since the window holds at most `w` items total.
- No arrival repeats within any window: 0 discards.
- `n = 1`: at most one arrival, never over the cap, answer 0.
- Discarded days are correctly ignored by the eviction step - they never re-enter `cnt` when they leave the window.