Two front elements play each round: the larger stays at the front, the smaller moves to the back, and the game ends as soon as one integer has won `k` consecutive rounds. With `n` up to `10^5` and `k` up to `10^9`, the naive trap is simulating with a deque for `k` rounds - once one number dominates, that could be a billion rotations. The saving observation is that the global maximum never loses, so after at most one pass it wins forever.

## The key observation

The front element changes only when a bigger number arrives. Losers are recycled to the back, but every recycled loser is smaller than the current front, so it can never win until that front is beaten - and the numbers that beat it come from the original array in order. Thus the sequence of champions is just a left-to-right scan: keep the running maximum and how many consecutive rounds it would have won.

## Approach

1. `best = arr[0]`, `wins = 0`.
2. For each `x` in `arr[1..]`:
   - if `x > best`, then `x` has just beaten the champion: set `best = x`, `wins = 1`;
   - otherwise `best` wins again: `wins += 1`.
3. Stop early when `wins == k`.
4. Return `best`.

```text
best = arr[0]
wins = 0
for x in arr[1..]:
    if x > best:
        best = x
        wins = 1
    else:
        wins += 1
    if wins == k:
        break
return best
```

Invariant: after processing `arr[0..i]`, `best` is the maximum of those elements and `wins` is the number of consecutive rounds it has won in the real game, capped at `k`. It holds initially and is preserved because the next challenger is exactly `arr[i+1]` - all earlier losers are smaller than `best` and sit behind the unprocessed elements. A larger `x` has won exactly one round (against the previous champion, itself on a streak), and a smaller challenger extends `best`'s streak. When the loop breaks, `best` has `k` consecutive wins by the invariant, so it is the winner. If the loop finishes without breaking, `best` is the global maximum; it can never lose again, so it will eventually reach `k` wins and is the guaranteed winner.

## Complexity

- **Time:** `O(n)` - one pass, stopping early once `k` wins accumulate.
- **Space:** `O(1)` - two variables, regardless of `k`.

## Edge cases

- `k = 1`: the first round decides; returns `max(arr[0], arr[1])`.
- `k` larger than `n`: the global maximum wins.
- Maximum already at the front: it wins every round, and the loop just counts.
- `n = 2`: one of the two always wins.
- `k` up to `10^9`: irrelevant, because the scan never simulates more than `n - 1` rounds.
