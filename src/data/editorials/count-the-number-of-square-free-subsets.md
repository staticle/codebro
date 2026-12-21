Count non-empty subsets of `nums` (length up to 1000, values 1..30) whose product is square-free, modulo `10^9+7`. There are up to `2^1000` subsets, so enumeration is out. A product is square-free exactly when no prime divides it twice - so the prime factorizations of the chosen values must be pairwise disjoint.

## The key observation

Values are at most 30, so only the ten primes `2, 3, 5, 7, 11, 13, 17, 19, 23, 29` can appear, and each value's prime set is a 10-bit mask. The product is square-free iff every chosen value is square-free and the masks are pairwise disjoint. That is a classic bitmask knapsack over `2^10 = 1024` states.

## Approach

- Count occurrences `cnt[x]`.
- `f[mask]` = number of subsets (of the values processed so far, plus any number of 1s) whose product has prime set exactly `mask`. Start with `f[0] = 2^cnt[1]`, because every 1 can be independently included or not.
- For each `x` from 2 to 30 with `cnt[x] > 0`: skip it if `4`, `9` or `25` divides `x` (one use already breaks square-freeness). Otherwise compute its mask and, for every state containing the mask, in decreasing state order, add `cnt[x] * f[state ^ mask]` to `f[state]`.
- Answer: `sum(f) - 1` (drop the empty subset), modulo.

```text
primes = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29]
f[0] = 2 ^ cnt[1]
for x = 2 .. 30:
    if cnt[x] == 0 or 4 | x or 9 | x or 25 | x: continue
    mask = bits of primes dividing x
    for state = 1023 down to 1:
        if state & mask == mask:
            f[state] += cnt[x] * f[state ^ mask]
return (sum(f) - 1) mod 1e9+7
```

Invariant: after processing values up to `x`, `f[mask]` counts the subsets using those values (each value type at most once) and any 1s whose product's prime set is exactly `mask`. Descending state order matters: `state ^ mask < state` has not yet been touched for this value, so a value type is used at most once - two copies of the same value share primes and would break square-freeness anyway. The factor `cnt[x]`, not `2^cnt[x]`, counts the choices of exactly one copy. Every transition requires `state` to contain `mask`, so no prime is ever used twice. Finally `sum(f)` includes every valid subset and subtracting 1 removes the empty one.

## Complexity

- **Time:** `O(30 * 2^10)` - about 30 thousand transitions.
- **Space:** `O(2^10)`.

## Edge cases

- Only 1s: answer `2^c - 1`.
- Values divisible by 4, 9 or 25 are unusable and ignored.
- Duplicate square-free values: each contributes a factor `cnt[x]`.
- The empty subset is counted in `f[0]` and removed at the end.
- `[1]` gives `1`.
- Apply the modulus after each addition to avoid overflow.
