The machines sit on a line, each holding some number of dresses. In one move every selected machine passes exactly one dress to one of its neighbors, all simultaneously. Return the minimum number of moves until every machine holds the average, or -1 when the total is not divisible by `n`. The naive trap is simulating moves, which is both slow and hard to make optimal. Another trap is assuming the answer is simply the largest surplus, or half the total surplus: a boundary between machines can carry only one dress per move, so long imbalances on one side pile up. For `[3,3,0,0,0,0]` no machine has more than 2 dresses above average, yet 4 moves are needed because four dresses must cross the boundary between the second and third machine.

## The key observation

Let `k` be the average and `x[i] = machines[i] - k` the surplus at machine `i` (negative for a deficit). Let `s[i] = x[0] + ... + x[i]` be the prefix sum: the net number of dresses that must cross the boundary between `i` and `i+1`, positive meaning left to right. Every crossing carries at most one dress per move, so at least `|s[i]|` moves are needed. Separately, a machine with surplus `x[i] > 0` must ship out that many dresses, at most one per move, so at least `x[i]` moves are needed. The answer is the maximum of all these bounds.

## Approach

```text
total = sum(machines)
if total % n != 0: return -1
k = total // n
ans = 0
s = 0
for x in machines:
    x = x - k
    s = s + x
    ans = max(ans, abs(s), x)
return ans
```

The scan accumulates the prefix sum after centering each value and folds each lower bound into `ans`. Negative surpluses never raise it, so `max(x)` only accounts for machines that must give dresses away.

Both bounds are tight. A greedy schedule - in each move, every machine with a surplus sends one dress toward the deficit, and deficits receive - can realize exactly the maximum bound: with `t` at least every `|s[i]|`, each boundary never has to carry more than one dress per move, and with `t` at least every surplus, no machine is asked to give more than one per move. Any extra dress on one side of a boundary is absorbed by the deficits on the other side in the order the prefix sums dictate, so after `t` moves all `x[i]` are zero.

## Complexity

- **Time:** `O(n)` - one pass for the total and one for the scan.
- **Space:** `O(1)` extra - a few counters.

## Edge cases

- Already balanced: returns 0.
- Total not divisible by `n`: returns -1 immediately (example 3).
- `n = 1`: always divisible, answer 0.
- `[0,3,0]`: the surplus bound dominates, answer 2.
- `[3,3,0,0,0,0]`: the prefix bound dominates, answer 4.
- Large counts: sums fit comfortably in a 64-bit integer.
