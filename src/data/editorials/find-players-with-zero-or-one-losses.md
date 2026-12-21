Each match `[winner, loser]` gives one loss to the loser. Return two sorted lists: players with no losses and players with exactly one, considering only people who played at least one match. The traps are counting wins instead of losses and forgetting that winners must also appear in the bookkeeping with zero losses.

## Approach

Keep a loss counter keyed by player. For each `[winner, loser]`, insert `winner` with count 0 if absent and increment `loser`. Then sort the entries by player and bucket them: count 0 goes to the first list, count 1 to the second, anything else is dropped.

```text
losses = {}
for winner, loser in matches:
    if winner not in losses: losses[winner] = 0
    losses[loser] += 1
ans = [[], []]
for player, count in sorted(losses.items()):
    if count < 2:
        ans[count].append(player)
return ans
```

After the loop, `losses[p]` is exactly the number of matches `p` lost, and `p` is a key if and only if `p` played. A player who never appears is correctly excluded, and a player who only wins is present with 0. Bucketing by `count` places 0-loss players in `answer[0]` and 1-loss players in `answer[1]`, while everyone with two or more losses is skipped. Iterating the sorted keys yields both lists in increasing order, which is the required output order.

## Complexity

- **Time:** `O(m log m)` where `m` is the number of distinct players (`m <= 2 * matches`), dominated by the sort; the counting itself is `O(matches)`.
- **Space:** `O(m)` for the map and the output.

## Edge cases

- A player who only wins: inserted with 0 and returned in the first list.
- A player with two or more losses: excluded from both lists.
- Nobody lost exactly once: the second list is still returned, as `[]`.
- A single match: `[[winner], [loser]]`.
- Player ids are arbitrary integers, not necessarily `1..n` - the map handles gaps naturally.
