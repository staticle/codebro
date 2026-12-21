Compute `num1 - num2` over `[1, n]`, where `num1` sums values not divisible by `m` and `num2` sums values divisible by `m`. Both `n` and `m` are at most 1000, so any correct method fits. The traps are bookkeeping ones: `m = 1` makes `num1` empty and the answer negative, and `m > n` makes `num2` empty. Building two filtered lists also does more work than needed.

## The key observation

Every integer in the range belongs to exactly one of the two sets, so the answer is a single sum where each term is `+i` or `-i`. There is no need to compute the two sums separately.

## Approach

- Walk `i` from `1` to `n`.
- If `i % m == 0`, add `-i`; otherwise add `i`.
- Return the accumulated total.

```text
ans = 0
for i in 1..n:
    if i % m == 0:
        ans -= i
    else:
        ans += i
return ans
```

Each iteration adds the contribution of `i` to `num1 - num2`: `+i` when it is counted in `num1`, `-i` when it is counted in `num2`. Since the two sets partition `[1, n]`, the running total after all iterations is exactly `num1 - num2`, with no double counting and no omitted value.

A closed form exists as well: with `q = n // m`, `num2 = m * q * (q + 1) / 2` and the total is `T = n * (n + 1) / 2`, so the answer is `T - 2 * num2`. The linear scan is the reference and is already fast enough.

## Complexity

- **Time:** `O(n)` - one iteration per integer.
- **Space:** `O(1)` - one accumulator.

## Edge cases

- `m = 1`: every integer is divisible, the answer is `-n * (n + 1) / 2`.
- `m > n`: nothing is divisible, the answer is the full sum.
- `n = 1`: `1` or `-1` depending on `m`.
- `m = n`: only `n` is subtracted.
