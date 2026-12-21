Decide whether some permutation of `n`'s digits is a digitorial number - one where the sum of the factorials of its digits equals the number itself. Enumerating permutations is the naive trap: with up to ten digits that is up to `10!` arrangements, and most are duplicates anyway. The insight is that you never need to enumerate anything.

## The key observation

The sum of digit factorials depends only on the multiset of digits, not their order. So compute `x`, the digit-factorial sum of `n`'s digits, once. If the multiset of `x`'s digits equals the multiset of `n`'s digits, then `x` is itself a permutation of `n`, and because `x`'s digits are exactly `n`'s digits, `x` equals the sum of factorials of its own digits - `x` is a digitorial permutation. Conversely, any digitorial permutation of `n` has the same digit multiset as `n`, hence the same factorial sum `x`, and a number is determined by its digits, so it must be `x`. The check is a sorted-string comparison.

## Approach

Precompute factorials `0!..9!`. Sum `f[digit]` over the digits of `n` to get `x`. Compare the sorted digit strings of `x` and `n`; equal multisets means a valid permutation exists.

```text
f = [1, 1, 2, 6, 24, 120, 720, 5040, 40320, 362880]
x = 0; y = n
while y > 0: x += f[y % 10]; y //= 10
return sorted_digits(x) == sorted_digits(n)
```

## Complexity

- **Time:** `O(d log d)` for `d` digits - linear digit extraction plus sorting at most ten characters.
- **Space:** `O(d)`.

## Edge cases

- `n = 145`: `1! + 4! + 5! = 145`, and the multisets match, so `true`.
- `n = 10`: the factorial sum is `2`, whose digits differ from `{1, 0}`, so `false`.
- No leading-zero worry: `x >= 1` always (every digit contributes at least `0! = 1`), so `x` written as a number never starts with `0`, and the multiset comparison already ignores order.
- Digit-count mismatch is caught automatically: `x` with more or fewer digits sorts to a different string.
- Digits repeat freely; multiset comparison handles duplicates.