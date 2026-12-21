Process `events` chronologically and count per user how many times they are mentioned. `MESSAGE` events carry `ALL`, `HERE` or a space-separated list of `id<number>` tokens (duplicates are counted per occurrence); `OFFLINE` events knock a user offline for 60 time units. Events are not sorted, and ties matter: a user who goes offline at time `t` is offline at `t`, so `OFFLINE` must be handled before `MESSAGE` at the same timestamp. The naive trap is scanning all users for every `ALL`.

## The key observation

`ALL` is state-independent: accumulate it in one lazy counter and add it to every user at the end. `HERE` is state-dependent: it scans the users and counts those online. User `i` is online at `cur` iff `online_t[i] <= cur`, where `online_t[i]` is the time until which they are offline (initially 0).

## Approach

Sort by `(timestamp, third character of the event type)` - `'F'` from `OFFLINE` sorts before `'S'` from `MESSAGE` - then replay the events as the reference does.

```text
sort events by (int(e[1]), e[0][2])
ans = [0] * numberOfUsers; online_t = [0] * numberOfUsers; lazy = 0
for (etype, ts, s) in events:
    cur = int(ts)
    if etype starts with "O": online_t[int(s)] = cur + 60
    elif s starts with "A": lazy += 1
    elif s starts with "H":
        for i in 0..numberOfUsers-1:
            if online_t[i] <= cur: ans[i] += 1
    else:
        for tok in s.split(" "): ans[int(tok[2:])] += 1
for i in 0..numberOfUsers-1: ans[i] += lazy
return ans
```

By induction over the sorted events, `online_t[i] <= cur` holds exactly when user `i` is online at `cur` (the offline interval is `[t, t + 60)`), and `ans` holds the mentions so far. The lazy `ALL` counter is equivalent to incrementing everyone at that moment because a mention does not depend on any later state - adding it at the end gives the same per-user totals. The tie order matches the semantics of going offline at `t`.

## Complexity

- **Time:** `O(E log E + E * U)` worst case - the sort, then a possible full user scan per `HERE`; the lazy counter keeps `ALL` at O(1).
- **Space:** `O(U + E)`.

## Edge cases

- `OFFLINE` and `MESSAGE` at the same timestamp: offline first.
- An `id` mention of an offline user still counts.
- Duplicate ids in one mentions string are counted per occurrence.
- `HERE` when everyone is offline: nobody counts.
- A second `OFFLINE` for the same user overwrites the deadline.
- A user comes back online exactly at `t + 60`, so `online_t[i] <= cur` is the right test.
