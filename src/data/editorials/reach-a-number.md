Starting at 0, move 1 step, then 2, then 3, and so on, each move either left or right; return the minimum number of moves to land exactly on `target`, with `|target|` up to `10^9`. The sign is irrelevant because the problem is symmetric, so work with `|target|`. The naive traps are BFS over reachable positions - the frontier explodes and the target is far too large - and greedy walking toward the target, which ignores that an overshoot can only be repaired when it has the right parity.

## The key observation

After `k` moves the furthest you can be is `s = 1 + 2 + ... + k`, and every reachable endpoint is `s - 2d` for some sum `d` of a subset of the moves: flipping a right move to the left subtracts twice its length. So an endpoint never exceeds `s` and always shares its parity. Conversely, when `s >= target` and `s - target` is even, flipping the single move of length `(s - target) / 2` lands exactly on `target` - and that move exists, because at the first `k` with `s >= target` the previous sum was `s - k < target`, hence `s - target < k`.

## Approach

- Replace `target` by `abs(target)`.
- Keep `s = 0` (sum of moves so far) and `k = 0`.
- Loop: if `s >= target` and `(s - target)` is even, return `k`; otherwise increment `k` and add it to `s`.
- The first success is minimal because every smaller `k` fails one of the two necessary conditions.

```text
target = abs(target)
s = 0
k = 0
loop:
    if s >= target and (s - target) is even: return k
    k += 1
    s += k
```

Necessity: any endpoint after `k` moves is `s - 2d`, so it has `s`'s parity and is at most `s`; if either condition fails, `k` moves cannot reach `target`. Sufficiency: when both hold, flipping the move of length `(s - target) / 2` changes the endpoint to `s - (s - target) = target`, and the length is a valid move since it is less than `k`. The loop tests `k` in increasing order, so it returns the smallest feasible one.

## Complexity

- **Time:** `O(sqrt(target))` - `s` grows quadratically, so the loop stops near `k = sqrt(2 * target)`.
- **Space:** `O(1)`.

## Edge cases

- Negative target: `abs` makes it identical to the positive case.
- `target = 2`: `s` goes 1 (too small), 3 (odd gap), 6 (even gap) -> 3 moves.
- `target = 3`: 1, then 3 -> 2 moves.
- `target = 4`: 1, 3, 6 -> 3 moves, flipping the 1 to get `-1 + 2 + 3`.
- Large target: `k` is about 44721 for `10^9`, and sums fit comfortably in 64 bits.
- `target = 0` is excluded, but the loop would return 0.
