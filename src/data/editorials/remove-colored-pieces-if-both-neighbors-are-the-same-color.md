A line of `'A'` and `'B'` pieces; Alice and Bob alternate, Alice first. Alice may delete an `'A'` whose two neighbors are `'A'`, Bob a `'B'` whose two neighbors are `'B'`; pieces at the ends can never be removed. A player with no legal move loses. Return whether Alice wins under optimal play.

The naive trap is searching the game tree or simulating choices: with $n = 10^5$ that is hopeless, and which piece inside a run gets removed looks meaningful but is not. The reference solution instead counts how many moves each player has.

## The key observation

A move is only possible inside a monochromatic run. Removing a piece from a run of length $L$ shortens it by one, so that run offers exactly $L - 2$ moves in total before it becomes too short. Removing one piece never creates or destroys moves in another run, because runs are separated by the opposite color and the ends cannot change. So Alice's total supply is $a = \sum_{A\text{-runs}} \max(0, L-2)$ and Bob's is $b$, summed over B-runs, independent of the order of play.

The game is then two piles consumed on their owner's turns. If $a > b$, after Bob's $b$-th move Alice still has a move while Bob has none, so Alice wins. If $a \le b$, Alice runs out first - when $a = b$ she takes her last move and Bob answers, leaving her with nothing - so Bob wins. Hence the answer is simply $a > b$.

## Approach

Scan maximal runs, compute $L - 2$, and add it to the counter of the run's color when positive:

```text
a = 0, b = 0
for each maximal run of equal characters with length L:
    if L > 2:
        if run color == 'A': a += L - 2
        else: b += L - 2
return a > b
```

Each run is independent, so the total number of legal moves available to a player is exactly the sum of its runs' contributions; no strategy can change that total. The turn-order argument above then decides the winner from the two totals.

## Complexity

- **Time:** $O(n)$ - one pass over the string.
- **Space:** $O(1)$ - two counters.

## Edge cases

- No run of length at least 3: $a = b = 0$, returns `false`.
- `"AAA"`: $a = 1$, $b = 0$, returns `true`.
- `"AA"`: the run gives zero moves, returns `false`.
- `"ABBBBBBBAAA"`: the B run gives 5, the A run gives 1, returns `false`.
- Runs touching an end count the same as interior runs: only the two end pieces are unremovable, which $L-2$ already accounts for.
- A run of length 3 contributes exactly one move.
- Alternating colors: every run has length 1 and the answer is `false`.
