Count subsets of indices whose product is a product of distinct primes, modulo `10^9 + 7`. With `n` up to 10^5, enumerating subsets is impossible, but each value is at most 30, and the primes below 30 are only `2, 3, 5, 7, 11, 13, 17, 19, 23, 29` - ten of them. So a subset's product is squarefree exactly when it never repeats a prime, which is a property of a 10-bit mask. The traps are forgetting that the many `1`s multiply the answer by `2^cnt[1]`, and counting equal values as one choice instead of `cnt[x]` index choices.

## The key observation

A good subset contains at most one copy of any value `x > 1`: two copies would square a prime factor. Values divisible by 4, 9 or 25 can never appear at all. So each usable value is either chosen once or not, and the state only needs the set of primes used so far.

## Approach

Mask DP over the ten primes.

- Count occurrences `cnt[x]`.
- `f[mask]` is the number of index subsets built from processed values whose prime union is exactly `mask`. Initialize `f[0] = 2^cnt[1]`, because every `1` is independent and never changes the mask.
- For each `x` from 2 to 30 with `cnt[x] > 0` and `x` squarefree, compute `mask_x` from its prime factors.
- Iterate `state` from the full mask down to `1`; when `state` contains `mask_x`, do `f[state] += cnt[x] * f[state ^ mask_x]`.
- Answer: the sum of `f[mask]` over non-empty masks.

```text
cnt = frequency of each value
f[0] = 2 ^ cnt[1], f[mask > 0] = 0
for x in 2 .. 30:
    if cnt[x] == 0 or x % 4 == 0 or x % 9 == 0 or x % 25 == 0: continue
    mask = bit i for each prime p_i dividing x
    for state in full .. 1:
        if state & mask == mask:
            f[state] = (f[state] + cnt[x] * f[state ^ mask]) mod MOD
return sum(f[1 .. full]) mod MOD
```

The invariant after processing values up to `x` is that `f[mask]` counts exactly the subsets of indices using only those values, with squarefree product whose prime set is `mask`. When `x` is handled, reverse iteration guarantees `f[state ^ mask]` still belongs to the previous layer, so `x` is used at most once; the factor `cnt[x]` picks which occurrence represents it, and choosing no `x` leaves `f[state]` untouched. Prime masks only ever combine disjointly, so each subset is counted once. Finally `f[0]` is excluded: a product of one or more primes is required, and an all-`1` subset is not good.

## Complexity

- **Time:** `O(30 * 2^10)` - ten-bit states times the value range, independent of `n`.
- **Space:** `O(2^10)` for `f`.

## Edge cases

- All elements are `1`: answer 0.
- A single `1`: answer 0.
- `[2, 2]`: answer 2, one singleton per index.
- Values like `4`, `8`, `9`, `12`: skipped because they repeat a prime.
- `[1, 2]`: answer 2, since `[2]` and `[1, 2]` both have product 2.
- Huge counts of `1`s: handled by the initial `2^cnt[1]`; keep intermediate products in 64-bit in fixed-width languages.
