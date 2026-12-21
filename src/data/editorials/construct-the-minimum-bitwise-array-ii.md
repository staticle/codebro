Same question as the first version of this problem, but now `x` can be as large as `10^9`. Testing every `a` from 0 to `x` is no longer remotely feasible, so the solution must exploit the bit structure of `a | (a+1)` and finish in `O(1)` per value. The trap is iterating over candidates: the valid `a` form a tiny structured set, and the minimum is found by inspecting at most 32 bits of `x`.

## The key observation

Adding one to `a` flips its trailing run of ones to zeros and sets the first zero above it. Let `t` be the number of trailing ones of `a`; then `a+1` differs from `a` only in bits `0..t`, and OR-ing the two gives `a | (a+1) = a + 2^t`. So a solution for `x` must satisfy `x = a + 2^t` where `x` has bits `0..t` all set. If `T` is the trailing-ones count of `x`, the admissible `t` are `0..T-1`, the candidates are `a = x - 2^t`, and the smallest is at `t = T-1` - `x` with bit `T-1` cleared.

## Approach

For each prime `x`:

- If `x == 2` (the only even prime, `T = 0`) there is no candidate: append `-1`.
- Otherwise find `T` by scanning `i = 1, 2, ...` while bit `i` of `x` is 1, and append `x ^ (1 << (T-1))`.

```text
for x in nums:
    if x == 2:
        ans.append(-1)
    else:
        i = 1
        while bit i of x is 1:
            i += 1
        ans.append(x ^ (1 << (i - 1)))
```

The candidate set is complete: any `a` with `a | (a+1) = x` has `t` trailing ones and `a = x - 2^t`, which forces bits `0..t` of `x` to be set, so `t <= T-1`. Conversely every such `t` gives a valid `a`, because subtracting `2^t` from `x` clears exactly bit `t` and leaves bits `0..t-1` set, so `a` has exactly `t` trailing ones and `a + 2^t = x`. The minimum over `t` is attained at the largest one, `T-1`. The special case `x = 2` is needed because `T = 0` has no `t-1`; without it the scan would stop at bit 2 and produce `0`, and `0 | 1 = 1 != 2`.

## Complexity

- **Time:** `O(n * 32)` - a bounded bit scan per value, independent of the magnitude of `x`.
- **Space:** `O(n)` for the answer.

## Edge cases

- `x = 2`: `-1` (the only prime without bit 0 set).
- `x = 3`: `1`.
- `x = 5`: `4`.
- `x = 7`: `3`.
- A Mersenne prime `2^m - 1`: the scan runs `m` bits and the answer is `2^(m-1) - 1` (e.g. `31 -> 15`).
- A prime just above a long run of ones: the scan stops at the first zero bit after the run.
