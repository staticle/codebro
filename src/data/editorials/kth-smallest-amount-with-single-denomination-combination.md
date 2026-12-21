An amount is obtainable iff it is a multiple of at least one coin - coins of different denominations cannot be combined. With `k` up to `2 * 10^9` we cannot generate amounts one by one. Instead, binary search the answer: for a cap `X`, count how many obtainable amounts are `<= X`, and find the smallest `X` whose count reaches `k`.

## The key observation

The obtainable amounts up to `X` are the union over coins `c` of the multiples of `c` capped at `X`. The size of a union is computed by inclusion-exclusion: for every non-empty subset `S` of coins, the multiples of `lcm(S)` are counted with sign `(-1)^(|S|+1)`, so `count(X) = sum over non-empty S of (-1)^(|S|+1) * floor(X / lcm(S))`. The count is non-decreasing in `X`, so binary search applies. A safe upper bound is `min(coins) * k`, because the multiples of the smallest coin alone already give `k` obtainable amounts by then; the reference uses `10^11`, which covers `25 * 2 * 10^9`.

## Approach

- Binary search `X` in `[1, 10^11]`.
- For `mid`, iterate masks `1 .. (1 << n) - 1`; for each, fold the `lcm` of the selected coins, breaking early once it exceeds `mid` (then the term is zero).
- Add `mid / lcm` when the popcount is odd, subtract it when even.
- If the total is at least `k`, move the right bound to `mid`; otherwise set `left = mid + 1`.
- Return `left`.

```text
check(X):
    cnt = 0
    for mask in 1 .. (1 << n) - 1:
        v = 1
        for j in 0 .. n-1:
            if mask has bit j:
                v = lcm(v, coins[j])
                if v > X: break
        if popcount(mask) is odd: cnt += X / v
        else:                     cnt -= X / v
    return cnt >= k

lo = 1, hi = 10^11
while lo < hi:
    mid = (lo + hi) / 2
    if check(mid): hi = mid
    else:          lo = mid + 1
return lo
```

Inclusion-exclusion makes `count(X)` exactly the number of distinct obtainable amounts `<= X`. The binary search maintains `count(lo - 1) < k <= count(hi)`, so it converges to the smallest `X` with `count(X) >= k`; since the count only increases at obtainable amounts, that `X` is the `k`-th smallest one.

## Complexity

- **Time:** `O(2^n * n * log(hi))` with `n <= 15` - roughly `1.8 * 10^7` basic operations.
- **Space:** `O(1)` beyond the input.

## Edge cases

- `k = 1`: the smallest coin.
- A coin equal to `1`: answer `k`.
- A single coin `c`: the answer is `k * c`.
- Redundant coins such as `6` alongside `3`: inclusion-exclusion still counts correctly.
- Intermediate `lcm` products can exceed both 32-bit and double precision, so the references use 64-bit arithmetic (`BigInt` in TypeScript).
