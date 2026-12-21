Given `n` as a decimal string (up to 18 digits), return the closest integer that is a palindrome and is not `n` itself; on a tie return the smaller one. The naive trap is stepping outward one integer at a time until a palindrome appears - palindrome gaps near $10^{18}$ can be on the order of $10^9$, which is far too slow. The key is that a palindrome is completely determined by its first half, so only a handful of candidates can possibly be closest.

## The key observation

A palindrome of length `l` is determined by its prefix of `ceil(l/2)` digits: mirror that prefix and you have the whole number. So the nearest same-length palindrome must have a prefix very close to `n`'s prefix - it is enough to try `left - 1`, `left`, and `left + 1`, where `left` is the first `ceil(l/2)` digits of `n`. Changing length is handled separately: the closest shorter palindrome is `99...9` (`10^(l-1) - 1`) and the closest longer one is `100...001` (`10^l + 1`); any other different-length palindrome is farther from `n`.

## Approach

1. Parse `x = int(n)` and let `l = len(n)`.
2. Seed the candidate set with `10^(l-1) - 1` and `10^l + 1`.
3. Let `left` be the integer formed by `n`'s first `(l+1)//2` digits.
4. For each `p` in `{left-1, left, left+1}`, mirror it: set `i = p` and `j = i` when `l` is even, else `j = i // 10`; while `j > 0`, append `j % 10` to `i` and divide `j` by 10.
5. Discard `x` itself from the set.
6. Choose the candidate minimizing `(|t - x|, t)` - distance first, value second - and return it as a string.

```text
nearestPalindromic(n):
    x = int(n)
    l = length(n)
    cand = { 10^(l-1) - 1, 10^l + 1 }
    left = int(n[0 .. (l+1)/2 - 1])
    for p in [left-1, left, left+1]:
        i = p
        j = i if l is even else i // 10
        while j > 0:
            i = i * 10 + j % 10
            j = j // 10
        cand.add(i)
    cand.remove(x)
    return str(argmin over t in cand of (abs(t - x), t))
```

Every same-length palindrome is `mirror(q)` for exactly one prefix `q`, and `mirror` is strictly increasing in `q`. Among `q < left` the closest mirror comes from `q = left - 1`, and among `q > left` from `q = left + 1`; `q = left` is the palindrome sharing `n`'s prefix. Any `q <= left - 2` gives a mirror at most that of `left - 1`, hence no closer, and symmetrically above. For different lengths, every shorter palindrome is at most `10^(l-1) - 1` and every longer one at least `10^l + 1`, so the boundary candidates dominate. The set therefore contains a closest palindrome; removing `x` enforces "not including itself", and the tie-break picks the smaller on equal distance.

## Complexity

- **Time:** `O(l)` - constant number of mirror operations on at most `l` digits.
- **Space:** `O(l)` for the string and numeric conversions.

## Edge cases

- `n = "1"`: `0` and `2` tie at distance 1, so `"0"`.
- `n = "9"`: `"8"`.
- `n = "10"`: `"9"`.
- `n = "11"`: the nearest non-self palindrome is `"9"`.
- `n = "999"`: `"1001"` is two away, much closer than `"989"`.
- `n = "1000"`: `"999"` and `"1001"` tie, so the smaller `"999"`.
- Odd length: the middle digit is dropped before mirroring (`j = i // 10`) so it is not duplicated; even length mirrors the whole prefix.
