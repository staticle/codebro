Players `0` to `n - 1` stand in a queue; the first two play, the winner stays at the front, the loser goes to the back, and we return the initial index of the first player to win `k` games in a row. Skills are unique, `n` is up to `10^5`, and `k` is up to `10^9`, so simulating game by game for `k` wins is the trap; the key is that the queue order of challengers never actually changes.

## The key observation

The champion always faces challengers in their original index order `1, 2, ..., n-1`, then wraps around, because losers are appended in the order they lost. The champion changes only when a stronger player appears. Once the global maximum becomes champion it can never lose, so it is the eventual winner; and since it beats every other player within one pass, `k` can be capped at `n - 1` without changing the answer.

## Approach

- Replace `k` with `min(k, n - 1)`.
- Track the current champion `i` and its current streak `cnt`.
- For each challenger `j` from `1` to `n - 1`:
  - if `skills[j] > skills[i]`, the challenger takes over: `i = j` and `cnt = 1`;
  - otherwise the champion wins: increment `cnt`.
- Stop as soon as `cnt == k`, and return `i`.

```text
k = min(k, n - 1)
i = 0
cnt = 0
for j in 1 .. n-1:
    if skills[i] < skills[j]:
        i = j
        cnt = 1
    else:
        cnt += 1
    if cnt == k:
        break
return i
```

The invariant is that after game `j` the champion among players `0..j` is `i`, and `cnt` is the number of consecutive wins it has in this pass, reset to `1` when it took over because the game it just won is its first. Games are scanned in chronological order, so if `cnt` reaches `k`, `i` is genuinely the first to do it. If the loop finishes without reaching `k`, `i` is the global maximum, which never loses again and will eventually reach `k` consecutive wins, so it is still the right answer. Capping `k` at `n - 1` is safe because the maximum reaches `k` wins within its first full pass as champion, and no one else can win while it holds the front.

## Complexity

- **Time:** `O(n)` - a single pass over the players.
- **Space:** `O(1)` auxiliary.

## Edge cases

- `k = 1`: the winner of the very first game, which is the stronger of players `0` and `1`.
- `n = 2`: `k` is capped to `1`, so the stronger player is returned.
- Maximum at index `0`: it wins `n - 1` games in a row and is returned.
- Maximum at index `n - 1`: it takes over on the last game and is returned even though the loop ends with `cnt = 1`.
- Huge `k`: the cap makes it behave like `k = n - 1`.
- Equal skills cannot occur, so ties never need a rule.
