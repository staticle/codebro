Fight monsters left to right, each with a strength, where interval boosts add a temporary bonus while you fight any monster in their range, and your strength is clamped at `0` after each kill. With up to `5 * 10^4` monsters and boosts, recomputing the bonus per monster by scanning all boosts is `O(n * B)` - the trap. The other trap is guessing the answer: strengths reach `10^9`, so the initial strength must be found, not simulated.

## The key observation

Feasibility is monotone in the initial strength: if some `v` works, any larger `v` works, because at every step your strength stays at least as high. And for a fixed `v` the whole fight is deterministic - there are no choices - so a feasibility check is a single `O(n)` simulation. Binary search the answer, and precompute per-index bonuses with a difference array.

## Approach

- Build a difference array `d` of length `n + 1`: for each boost `[l, r, v]` do `d[l] += v` and `d[r + 1] -= v`. A running prefix sum then yields the exact bonus at each index.
- Define `check(v)`: sweep the monsters, adding the bonus as you go; fail if `v + bonus < monsters[i]`, otherwise set `v = max(v - monsters[i], 0)`.
- Binary search `v` over `[0, 10^15]`, moving `r` to `mid` when feasible and `l` to `mid + 1` otherwise.

```text
d = [0] * (n + 1)
for (l, r, v) in boosts:
    d[l] += v
    d[r + 1] -= v

check(v):
    bonus = 0
    for i, monster in enumerate(monsters):
        bonus += d[i]
        if v + bonus < monster: return False
        v = max(v - monster, 0)
    return True

l, r = 0, 10^15
while l < r:
    mid = (l + r) // 2
    if check(mid): r = mid
    else: l = mid + 1
return l
```

The prefix sum of `d` at index `i` is exactly the sum of boosts covering `i`, so `check` simulates the unique forced trajectory for a given start. Monotonicity justifies the search: by induction, starting one point higher leaves strength at least as high after every kill, so feasibility is a threshold property. The bound `10^15` is safe because starting with the total of all monster strengths always works - your strength never falls below the sum of the remaining monsters - and that total is at most `5 * 10^13`.

## Complexity

- **Time:** `O((n + B) log(10^15))` - about 50 checks, each linear.
- **Space:** `O(n)` for the difference array.

## Edge cases

- No boosts: the answer is driven purely by strength decay.
- Overlapping boosts on the same index: values stack.
- A bonus large enough to trivialize a monster: strength can stay clamped at `0`.
- The clamp matters: strength never goes negative, which only helps later monsters.
- Sum overflow in `v + bonus` with `10^9` values - use 64-bit integers.