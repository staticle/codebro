For each prime `x` we need the smallest `a` with `a | (a+1) == x`, or `-1` if none exists. With `x <= 1000` a scan over `a` from 0 upward would pass, but the reference solves it with a bit argument that costs at most 32 steps per value and needs no search. The trap is scanning blindly: `a | (a+1)` has a rigid shape, and once you see it the answer is read directly from `x`.

## The key observation

If `a` ends in `t` ones (bits 0..t-1) and bit `t` is zero, then `a+1` clears those ones and sets bit `t`, so `a | (a+1) = a + 2^t`. For this to equal `x`, `x` must have bits `0..t` all set. Writing `T` for the number of trailing ones of `x`, the possible `t` are exactly `0..T-1`, with `a = x - 2^t`. That value decreases as `t` grows, so `t = T-1` is optimal: clear bit `T-1` of `x`.

## Approach

For each `x`:

- `x == 2` is the only even prime: `T = 0`, no `t` exists, so append `-1`.
- Otherwise scan `i = 1, 2, ...` until bit `i` of `x` is zero - that `i` is `T` - and append `x ^ (1 << (i-1))`.

```text
for x in nums:
    if x == 2:
        ans.append(-1)
    else:
        for i = 1, 2, ...:
            if bit i of x is 0:
                ans.append(x ^ (1 << (i - 1)))
                break
```

Every valid `a` must have the form `x - 2^t` for some `t` with bits `0..t` of `x` set, so the candidate set is exactly `{x - 2^t : 0 <= t <= T-1}`. Each candidate is valid: `x - 2^t` has bits `0..t-1` set and bit `t` cleared (subtracting `2^t` from a number with those bits set just clears bit `t`), hence exactly `t` trailing ones, and adding `2^t` back gives `x`. Since `x - 2^t` is smallest at the largest `t`, clearing bit `T-1` is the minimum. For `x = 2` there is no candidate at all.

## Complexity

- **Time:** `O(n * 32)` - at most 32 bit checks per number.
- **Space:** `O(n)` for the answer.

## Edge cases

- `x = 2`: `-1`.
- `x = 3` (`11`): `1`.
- `x = 5` (`101`): `4`.
- `x = 7` (`111`): `3`.
- `x = 31` (`11111`): `15` - for a Mersenne prime `2^m - 1` the answer is `2^(m-1) - 1`.
- Bits are only inspected from position 1 upward, since every odd prime has bit 0 set.
