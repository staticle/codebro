`n` people stand in a line, the pillow starts at person 1 and moves one person per second, reversing at the ends. Return who holds it after `time` seconds. Both values are at most 1000, so direct simulation is fast enough. The traps are off-by-one bounces: the direction must flip exactly when the pillow reaches person `n` or person `1`, not after trying to leave the line, and a cycle-based formula must treat the endpoints carefully.

## The key observation

The position is a triangle wave with period $2(n-1)$: it goes $1, 2, \dots, n, n-1, \dots, 1$. Simulating one second at a time with a direction variable is exact and simple; the only subtlety is flipping the direction when the new position is an endpoint, so the next step goes inward.

## Approach

Track `ans`, the current holder, and `k`, the direction (`+1` or `-1`). Repeat `time` times: `ans += k`; if `ans` is `1` or `n`, negate `k`. Return `ans`.

```text
ans = 1
k = 1
repeat time times:
    ans += k
    if ans == 1 or ans == n:
        k = -k
return ans
```

The invariant is that before each simulated second, `ans` is the holder and `k` points from `ans` toward the next person. Person 1 with `k = 1` matches the initial state. After `ans += k` the pillow is at the next person; if that person is an endpoint the only legal next move is inward, so negating `k` restores the invariant. An endpoint is never left outward, so `ans` always stays in $[1, n]$, and after exactly `time` iterations it is the holder the problem asks for.

## Complexity

- **Time:** $O(time)$ - one constant-time step per second.
- **Space:** $O(1)$.

## Edge cases

- `n = 2`: the holder alternates $1, 2, 1, 2, \dots$; even `time` gives 1, odd gives 2.
- `time = 1`: answer 2 for any $n \ge 2$.
- `time = n - 1`: answer `n`, with the first endpoint flip happening right after.
- `time` a multiple of the period $2(n-1)$: back at 1.
- Just past a bounce: the direction is already reversed, e.g. `n = 4, time = 5` gives 2.
