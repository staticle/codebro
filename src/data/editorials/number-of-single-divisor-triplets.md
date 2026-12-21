Given an array of positive integers, count the triplets of three distinct indices whose sum is divisible by exactly one of the three values at those indices. The array can have 10^5 entries, but every value is at most 100 - that small value bound is the whole problem. The naive trap is enumerating index triplets, which is `O(n^3)` (or `O(n^2)` with a lookup), far too slow at 10^5. A subtler trap is treating triplets as unordered sets: the problem counts ordered index triplets, as the example `[1, 2, 2]` returning 6 shows, and equal values need care to avoid double counting.

## The key observation

Values live in `[1, 100]`, so indices can be grouped into at most 100 buckets by value. Enumerating ordered triples of values is then at most 100^3 = 10^6 operations, and the number of index triplets realizing a value triple has a closed form based on bucket sizes.

## Approach

- Count occurrences of each value with a frequency map.
- For every ordered triple of values `(a, b, c)` taken from the distinct keys (repetition allowed), compute `s = a + b + c`.
- If exactly one of `a`, `b`, `c` divides `s`, add the number of ordered index triplets with values `(a, b, c)`:
  - `a == b`: `x * (x - 1) * z`
  - `a == c`: `x * (x - 1) * y`
  - `b == c`: `x * y * (y - 1)`
  - all distinct: `x * y * z`
  where `x, y, z` are the counts of `a, b, c`.

The case `a == b == c` can never qualify: `3a` is always divisible by `a`, so at least three divisors match.

```text
cnt = frequency map of nums
ans = 0
for a in keys(cnt):
    for b in keys(cnt):
        for c in keys(cnt):
            s = a + b + c
            if count of v in (a, b, c) with s % v == 0 == 1:
                if a == b:      ans += cnt[a] * (cnt[a] - 1) * cnt[c]
                elif a == c:    ans += cnt[a] * (cnt[a] - 1) * cnt[b]
                elif b == c:    ans += cnt[a] * cnt[b] * (cnt[b] - 1)
                else:           ans += cnt[a] * cnt[b] * cnt[c]
return ans
```

Every ordered index triplet has exactly one ordered value triple, and the divisibility test depends only on the values. For a value triple with three distinct values there are `x * y * z` index choices; with `a == b != c`, the two positions with value `a` must take distinct indices, giving `x * (x - 1)` ordered choices, times `z` for the third position. The symmetric cases are identical. Summing the products over qualifying value triples therefore counts each qualifying index triplet exactly once.

## Complexity

- **Time:** `O(u^3 + n)` where `u <= 100` is the number of distinct values, so at most about 10^6 iterations.
- **Space:** `O(u)` for the frequency map.

## Edge cases

- All values equal: every triplet is divisible by all three, so the answer is 0.
- A value with count 1 cannot fill a repeated position - the falling-factorial products become 0 naturally.
- The value 1 divides every sum, so a triplet containing 1 can still qualify only if the sum is divisible by exactly one of the other two values.
- The answer can be around `C(10^5, 3)`, roughly 1.6 * 10^14, so 32-bit languages need 64-bit accumulation.
- Large counts also make products like `x * (x - 1) * z` overflow 32-bit types.
