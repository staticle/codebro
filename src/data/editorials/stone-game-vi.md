Alice and Bob alternately claim stones from a shared pile. Stone $i$ is worth $a_i$ to Alice and $b_i$ to Bob, and each player sees the other's valuations. After all stones are gone, return `1` if Alice has more points, `-1` if Bob does, and `0` for a draw. With $n$ up to $10^5$, any minimax search over subsets is hopeless, and sorting by one player's values alone is the naive trap: a stone Alice loves may be worthless to Bob, and vice versa.

## The key observation

Taking a stone does two things: it scores points for the taker and denies those same points to the opponent. If Alice takes stone $i$, the score difference (Alice minus Bob) moves by $a_i$ (she gains) plus $b_i$ (Bob cannot gain it). If Bob takes it, the difference moves by $-(a_i + b_i)$ for the symmetric reason. So both players rank every stone by the same quantity $a_i + b_i$, and the game reduces to alternately grabbing the largest $a+b$.

An exchange argument confirms it. Suppose a player takes stone $y$ while a stone $x$ with $a_x + b_x \ge a_y + b_y$ is still available, and the opponent takes $x$ next. Swapping the two picks changes the difference by $(a_x + b_x) - (a_y + b_y) \ge 0$ in favor of the player who moves first in the pair, regardless of which player that is. So taking the larger sum is never worse, and by induction greedy play is optimal for both.

## Approach

Pair each stone's total value with its index, sort the pairs in descending order of total, and deal them alternately starting with Alice. Alice's score is the sum of `aliceValues` over even positions of this order; Bob's is the sum of `bobValues` over odd positions.

```text
pairs = [(aliceValues[i] + bobValues[i], i) for i in 0..n-1]
sort pairs descending by total
alice = sum aliceValues[i] for pairs at positions 0, 2, 4, ...
bob   = sum bobValues[i]   for pairs at positions 1, 3, 5, ...
return 1 if alice > bob, -1 if alice < bob, else 0
```

After sorting, the stones are dealt alternately starting with Alice, and because both players agree on the ordering, the best remaining stone is always at the front.

## Correctness

The invariant is that before each turn, the sorted order restricted to the remaining stones is exactly what greedy play would consume. The exchange argument shows that any strategy taking a lower-ranked stone while a higher-ranked one remains can be improved or matched by swapping the picks of the next two turns, so an optimal strategy exists that always takes the maximum. Applying this at every turn gives the alternating assignment above, and since the game is zero-sum and finite, that strategy profile yields the game's value. Hence the sign of `alice - bob` is the required result.

## Complexity

- **Time:** $O(n \log n)$ for the sort, then $O(n)$ to sum the alternating picks.
- **Space:** $O(n)$ for the pairs (the input arrays are not modified).

## Edge cases

- `n = 1`: Alice takes the only stone; her score is `aliceValues[0]` and Bob's is `0`, so she wins.
- Equal totals: tie order is arbitrary; swapping equal-sum stones cannot change the difference.
- Equal final scores: return `0` (a draw), checked before the win/loss branch.
- Alice moves first, so she gets the best stone by shared total regardless of private values.
- All values positive: no stone is ever a penalty, so every stone is taken.
