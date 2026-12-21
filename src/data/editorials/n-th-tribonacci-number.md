The Tribonacci sequence starts `0, 1, 1`, and each later term is the sum of the previous three. Return the `n`-th term for `n` up to 37. The naive trap is direct recursion: it branches three ways and recomputes the same terms exponentially often. A memo would fix that, but the recurrence only ever looks three terms back, so three rolling variables are enough.

## Approach

- Initialize `a, b, c = 0, 1, 1`, standing for `T0, T1, T2`.
- Repeat `n` times: the next term is `a + b + c`, then shift the window to `b, c, a + b + c`.
- After the loop, return `a`.

```text
a = 0; b = 1; c = 1
repeat n times:
    (a, b, c) = (b, c, a + b + c)
return a
```

The invariant is that after `t` iterations `(a, b, c) = (T_t, T_{t+1}, T_{t+2})`. It holds for `t = 0` by definition. If it holds for `t`, the next tuple is `(T_{t+1}, T_{t+2}, T_t + T_{t+1} + T_{t+2}) = (T_{t+1}, T_{t+2}, T_{t+3})` by the recurrence. After `n` iterations, `a = T_n`. For `n = 25` the loop returns `1389537`, matching the example. For vastly larger `n` one would switch to matrix exponentiation or fast doubling to get `O(log n)`, but with `n <= 37` that machinery buys nothing.

## Complexity

- **Time:** `O(n)` - one constant-time step per iteration.
- **Space:** `O(1)` - three variables.

## Edge cases

- `n = 0`: the loop does not run and `a = 0`.
- `n = 1` or `n = 2`: both return 1.
- `n = 4`: `T3 = 2` and `T4 = 4`.
- The assignment must be simultaneous (tuple or temporaries), otherwise the shifted values corrupt the sum.
- The largest `n = 37` is guaranteed to fit 32-bit, so no modulo or big integers are needed.
