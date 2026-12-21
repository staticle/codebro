Three piles, each move taking one stone from each of two non-empty piles, maximize the number of moves. With piles up to `10^5` the state space is far too large to search, so the answer has to come from a greedy or a formula. The naive traps: assuming the answer is `(a+b+c)/3` (all three piles drained evenly - false for `(1,8,8)`, whose answer is `8`), or always taking from the two smallest piles.

## Approach

The reference simulates a greedy: keep the piles sorted and, while the middle pile is non-empty, take one stone from the two largest piles, count a move, and re-sort. After sorting, a zero middle pile means fewer than two piles are non-empty, i.e. the game is over.

```text
s = sorted([a, b, c])
score = 0
while s[1] > 0:
    s[1] -= 1
    s[2] -= 1
    score += 1
    sort s
return score
```

Why the two largest? If a move uses a pile while a larger pile sits idle, swapping the smaller pile for the larger one cannot reduce future options - the greedy keeps the piles as balanced as possible, and balanced piles are what allow the game to continue longest.

Two upper bounds pin the answer down. Every move removes two stones, so the score is at most `floor(S/2)` for `S = a+b+c`. And every move takes at most one stone from the largest pile, so the score is at most `S - M` for `M = max(a,b,c)`. Hence the score is at most `min(floor(S/2), S - M)`. The greedy attains it: with the piles sorted, a case check on whether `s[2] >= s[0] + s[1]` shows that each move lowers `min(floor(S/2), S - M)` by exactly one, and that this quantity is zero exactly when the game is over (only one non-empty pile, or at most one stone in total). Summing the decreases gives the initial value of the formula, which is the upper bound, so the greedy is optimal.

## Complexity

- **Time:** $O(a+b+c)$ - at most `S/2` moves, each with a constant-size sort.
- **Space:** $O(1)$ - three piles.

## Edge cases

- One pile dominates (`(1,8,8)` or `(1,1,10)`): the answer is the sum of the two smaller piles, `S - M`.
- All equal (`(2,2,2)`): answer `3`, the `floor(S/2)` branch.
- `(1,1,1)`: one move, `1`.
- `(1,1,2)`: two moves, `2`.
- Minimal input `(1,1,1)` and maximal `(10^5,10^5,10^5)`: the simulation is linear in the pile sizes either way.
- The closed form `min(S//2, S-M)` computes the same answer in `O(1)` if the simulation is not wanted.
