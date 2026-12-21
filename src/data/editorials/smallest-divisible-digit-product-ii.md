Given a huge decimal string `num` (up to 2 * 10^5 digits) and `t` up to 10^14, find the smallest zero-free number >= `num` whose digit product is divisible by `t`, or `-1`. Incrementing until it works is hopeless; the way in is that divisibility only cares about the prime factors 2, 3, 5 and 7.

## The key observation

A digit product is divisible by `t` iff it contains every prime factor of `t` with at least the needed exponent; any other prime factor means `-1`. Represent each number by a 4-vector `(e2, e3, e5, e7)` of exponents; divisibility is componentwise `>=`, and extra factors are harmless (subtract with a floor at zero). Each digit has a fixed vector: `2:(1,0,0,0)`, `3:(0,1,0,0)`, `4:(2,0,0,0)`, `5:(0,0,1,0)`, `6:(1,1,0,0)`, `7:(0,0,0,1)`, `8:(3,0,0,0)`, `9:(0,2,0,0)`.

## Approach

Factor `t` into `required`; return `-1` if a remainder is left. Convert a prime vector to the canonical smallest digit multiset: triples of 2 become `8`, pairs of 3 become `9`, pairs of 2 become `4`, a leftover 2 and 3 become `6`, and a 3 next to a 4 is rewritten as `2` plus `6` (`12 = 3*4 = 2*6`, and sorted `2,6` beats `3,4`). Sorted ascending, this is the smallest number with that content.

If it is longer than `num`, return it - more digits always wins. If `num` is zero-free and already covers `required`, return it. Otherwise scan right to left with `prefix` = prime vector of `num[0..i-1]` (subtract `num[i]` as you go). Skip positions past the first `0`: a zero-free answer cannot share a prefix containing a zero. At `i`, try each `bigger > num[i]`: canonicalise the still-needed vector and, if it fits the `space = n-1-i` slots, return `num[:i] + bigger + "1" * (space - len) + digits`. If nothing fits, the answer has `n+1` digits: pad with `1`s and append the canonical digits.

```text
required, ok = factorize(t)
if not ok: return "-1"
need = toDigits(required)
if len(need) > len(num): return construct(need)

prefix = prime vector of all digits of num
firstZero = index of first '0', or n
if firstZero == n and required <= prefix: return num

for i = n-1 down to 0:
    prefix -= digitVector(num[i])
    if i > firstZero: continue
    for bigger = num[i]+1 .. 9:
        suffix = toDigits(required - prefix - digitVector(bigger))
        space = n - 1 - i
        if len(suffix) <= space:
            return num[:i] + bigger + "1" * (space - len(suffix)) + construct(suffix)

ext = toDigits(required)
return "1" * (n + 1 - len(ext)) + construct(ext)
```

The invariant is that `prefix` always equals the prime content of `num[0..i-1]`. Any valid answer either equals `num` or first differs at some position with a larger digit; scanning `i` right-to-left and `bigger` ascending finds the smallest such answer: a later first difference is always smaller, and the suffix uses the smallest zero-free digits - `1`s (contributing nothing) then the canonical ascending multiset. The zero rule is why positions after `firstZero` are skipped.

## Complexity

- **Time:** `O(n * 9 * 10)` = `O(n)` - constant vector work per position.
- **Space:** `O(n)` for the output; the prefix vector is `O(1)`.

## Edge cases

- `t = 1`: `num` if zero-free, otherwise raise the first zero.
- `t` has a prime factor above 7: `-1`.
- `num` already zero-free and divisible: returned unchanged.
- `num` contains a zero: the answer must differ before that zero.
- Required digits exceed the length: a longer number is always larger.
- No position fits: extend to `n+1` digits with leading `1`s.
