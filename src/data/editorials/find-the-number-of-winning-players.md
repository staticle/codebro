`pick` lists pairs (player, color), and player $i$ wins if some color was picked by them more than $i$ times - player 0 wins with a single ball, player 1 needs two of one color, and so on. Count how many players win. A naive check would recount all picks for every player and color, which is wasteful even at these small limits.

## The key observation

A player's win condition depends only on the maximum count over colors, and counts only grow. So keep a table `cnt[player][color]`, increment it on each pick, and add the player to a set the moment one count exceeds the player's index. Once a player is in the set nothing can remove them.

## Approach

The limits are tiny ($n \le 10$, colors $\le 10$), so a fixed $n \times 11$ table and a set of winners suffice.

```text
cnt = n x 11 zeros
winners = empty set
for (x, y) in pick:
    cnt[x][y] += 1
    if cnt[x][y] > x:
        winners.add(x)
return len(winners)
```

By induction over the picks, `winners` always contains exactly the players who have some color count greater than their index: a player is added exactly when such a count first appears, and counts never decrease. Hence the final set is exactly the winning set, and its size is the answer. Different players are independent, so multiple winners are counted correctly.

## Complexity

- **Time:** $O(|pick|)$ - one constant-time update per pick.
- **Space:** $O(n)$ - the table is $n \times 11$.

## Edge cases

- Player 0 - wins with any pick, since $1 > 0$.
- A player picking four different colors once each - no count exceeds the index, no win.
- Players with no picks - they never win.
- `n = 4, pick = [[0,0],[1,0],[1,0],[2,1],[2,1],[2,0]]` - players 0 and 1 win, answer 2.
- Repeated colors are what matter; distinct colors never combine.
