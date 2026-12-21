Each player can be matched with at most one trainer whose capacity is at least the player's ability, and each trainer serves at most one player. Maximize the number of pairs. Both arrays can have $10^5$ entries, so testing all pairs is $O(nm)$. The naive traps are matching an arbitrary fitting trainer and consuming a strong trainer that a stronger player will need later, and sorting only one side - a greedy scan over unsorted capacities can skip a trainer that fits an earlier player.

## Approach

Sort players and trainers ascending. Sweep players from weakest to strongest with a pointer `j` into the trainers: advance `j` past every trainer that cannot serve the current player (`trainers[j] < player`), then, if a trainer remains, match the two and advance both. If the trainers run out, no stronger player can be served either, so stop and return the number of matches made.

Exchange argument: let `p` be the weakest player and `t` the weakest trainer with capacity $\ge p$. Some optimal matching can match `p`: if `p` is unmatched but `t` serves another player `q`, then $p \le q \le t$, so swapping `p` in keeps the matching feasible and the same size. If `p` is matched to `t'`, then $t \le t'$ by minimality of `t`, so replacing `t'` with `t` keeps it feasible. Hence some optimal solution uses `(p, t)`; remove the pair and recurse.

```text
sort(players); sort(trainers)
j = 0
for i, p in players:
    while j < len(trainers) and trainers[j] < p:
        j += 1
    if j == len(trainers):
        return i
    j += 1
return len(players)
```

Invariant: before player `i` is considered, `j` is the first trainer not consumed, all consumed trainers are matched, and every skipped trainer has capacity below `players[i]` - and since players are sorted, below every remaining player too, so nothing usable was discarded. The number of matches made is `i`. When the pointer reaches the end, no remaining player has a usable trainer. The exchange argument shows each greedy choice belongs to some optimum, so by induction the final count is optimal.

## Complexity

- **Time:** $O(n \log n + m \log m)$ - dominated by sorting both arrays; the sweep is linear.
- **Space:** $O(1)$ extra beyond the in-place sorts.

## Edge cases

- No trainer fits the weakest player: returns 0.
- Every player can be served: returns `min(n, m)`.
- Player ability exactly equals trainer capacity: a valid match.
- Duplicate abilities or capacities: handled by the sorted sweep.
- One trainer and many players: at most one match.
- More trainers than players: the sweep ends after all players are matched.
- All trainers too weak: the pointer exhausts immediately.
