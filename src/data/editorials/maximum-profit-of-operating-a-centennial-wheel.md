The wheel has four gondolas of capacity four. Each rotation costs `runningCost`, boards up to four waiting customers (nobody may wait while a seat is free), and each boarded customer pays `boardingCost`. Customers arrive in batches before rotation `i`. We may stop at any time and want the rotation count at which cumulative profit is maximal - the earliest such count - or -1 if no rotation is profitable.

The naive trap is to evaluate profit only after all customers have arrived, or to forget the backlog: after the array ends, waiting customers still board on later rotations, and those rotations can turn a loss into a profit.

## Approach

- Track `wait` (customers queued), `profit` (cumulative), `best` (best profit so far, 0), `ans` (-1), and rotation counter `i`.
- Repeat while `wait > 0` or `i < n`:
- Add `customers[i]` to `wait` if `i < n` (the batch arrives before this rotation).
- `board = min(4, wait)`; `wait -= board` - the gondola closest to the ground takes up to four people, and nobody waits if a seat is free.
- `i += 1` counts the rotation.
- `profit += board * boardingCost - runningCost`.
- If `profit > best`, record `best = profit` and `ans = i` - the strict `>` keeps the earliest rotation on ties.
- Return `ans`.

```text
ans = -1; best = 0; profit = 0; wait = 0; i = 0
while wait > 0 or i < n:
    wait += customers[i] if i < n else 0
    board = min(4, wait)
    wait -= board
    i += 1
    profit += board * boardingCost - runningCost
    if profit > best:
        best = profit
        ans = i
return ans
```

The simulation reproduces the unique deterministic evolution: before rotation `i` the batch arrives, and the rotation boards exactly `min(4, wait)` because customers may not be left waiting while space exists. Profit after `r` rotations is therefore fixed, and scanning every rotation - including the tail after the last batch while the backlog drains - evaluates all stopping points. Keeping the maximum with a strict comparison returns the smallest rotation achieving it, as required. If the maximum is never positive, `ans` stays -1.

## Complexity

- **Time:** $O(n + C/4)$ where $C \le 5 \cdot 10^6$ is the total customer count - the backlog drains four at a time.
- **Space:** $O(1)$ - a few counters.

## Edge cases

- All batches zero: no one boards, the loop ends immediately, -1.
- `4 * boardingCost <= runningCost`: no rotation can ever profit, -1.
- A profitable tail after the last batch: still considered by the `wait > 0` condition.
- Ties in profit: the earliest rotation is kept.
- More than four customers per gondola load: the excess stays queued for the next rotation.
