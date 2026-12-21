Start at the integer `1` and reach `target` using `+1` and at most `maxDoubles` doublings, minimizing the number of moves. `target` goes up to `10^9`, so a value-indexed DP over reachable integers is far too large, and the forward greedy is ambiguous - doubling early is not always better than doubling late. The useful direction is backwards: undo the moves from `target` down to `1`.

## The key observation

In reverse, a double becomes a halving and an increment becomes a decrement. If the current value is odd it could only have been produced by an increment (doubling always yields an even number), so the reverse step is forced: subtract one. If the value is even and doublings remain, halving is never worse than decrementing: two decrements followed by a halving cost three steps and land on `t/2 - 1`, while halving first and then decrementing once costs two steps and reaches the same place. When no doublings remain, only decrements are left, so the answer is the value minus one.

## Approach

The reference is a direct recursion on `(t, d)` - current value and doublings left - with no memo table, because each call makes exactly one recursive call and either `t` or `d` shrinks:

- `t == 1`: done, `0` moves.
- `d == 0`: `t - 1` increments.
- `t` even: `1 + moves(t / 2, d - 1)` (undo one double).
- `t` odd: `1 + moves(t - 1, d)` (undo one increment).

```text
moves(t, d):
    if t == 1: return 0
    if d == 0: return t - 1
    if t is even: return 1 + moves(t / 2, d - 1)
    return 1 + moves(t - 1, d)
```

The invariant is that `moves(t, d)` is the minimum number of forward moves from `1` to `t` using at most `d` doubles. For odd `t` every forward sequence ends in an increment, giving `1 + moves(t - 1, d)`. For even `t` with `d > 0`, an optimal sequence can be assumed to end in a double: if it ended in an increment, the previous value `t - 1` is odd and hence was also reached by an increment, and replacing that pair of increments by "increment to `t/2`, then double" saves a move. So the last move is a double and the rest is an optimal solution for `t/2` with `d - 1`. With `d == 0` only increments exist. Each case matches a real sequence, so the recursion is exact.

## Complexity

- **Time:** `O(log target)` - every two steps halve the value, and `d == 0` terminates the chain immediately.
- **Space:** `O(log target)` recursion depth, `O(1)` if rewritten iteratively.

## Edge cases

- `target = 1`: returns `0` immediately.
- `maxDoubles = 0`: returns `target - 1`.
- Odd target: decrements first until it becomes even.
- `target = 2`: one double, answer `1`.
- Plentiful doubles (`target = 10, maxDoubles = 4`): answer `4` via `1 -> 2 -> 4 -> 5 -> 10`.
