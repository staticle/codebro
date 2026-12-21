In a knockout tournament with $n$ teams, each round pairs teams off; when the count is odd one team advances without playing. Every match produces exactly one loser, and winners move on until a single champion remains. The task is to count the total matches played. The obvious approach is to simulate round by round, halving the team count and adding matches; it runs in $O(\log n)$ and is easy to get subtly wrong on byes. The reference does something much better.

## The key observation

A match eliminates exactly one team, and the tournament is not over until exactly one team is left. Starting from $n$ teams and ending with $1$ requires exactly $n - 1$ eliminations, no matter how the pairings are made or which team gets the bye in an odd round. Pairing structure is irrelevant to the total.

## Approach

Return `n - 1` directly.

```text
return n - 1
```

The round simulation would agree: with an even count $m$, $m/2$ matches leave $m/2$ teams, so matches equal teams lost; with an odd count $m$, $(m-1)/2$ matches leave $(m-1)/2 + 1$ teams, and again the matches equal the teams lost. Summing over rounds telescopes from $n$ down to $1$.

## Correctness

Invariant: after any round, the number of teams remaining equals the starting number minus the matches played so far. Each match has one loser who is removed, and every removed team lost exactly one match, while the bye team is not removed and plays no match. The invariant holds initially ($n - 0 = n$), is preserved per round, and at the end the remaining count is $1$, so matches played $= n - 1$. This is independent of the bracket, so the formula is exact.

## Complexity

- **Time:** $O(1)$ - a single subtraction.
- **Space:** $O(1)$ - no state.

## Edge cases

- `n = 1`: zero matches, and $1 - 1 = 0$ agrees.
- `n = 2`: one match decides the winner.
- Odd `n`: the bye team advances without playing, and the formula still holds because it eliminates nothing that round.
- Large `n` (up to 200): the answer fits easily in an integer, and the simulation's $O(\log n)$ is not needed.
