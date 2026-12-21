The string `s` is guaranteed to be a concatenation of anagrams of some hidden string `t`, and we want the smallest possible length of `t`. Two facts constrain the search: `|t|` must divide `n`, and every contiguous block of length `|t|` must be an anagram of `t`. The naive traps are returning the number of distinct letters, trying only `n` itself, or testing a candidate length without splitting the whole string - a length can look plausible on the first block and fail later.

## Approach

Count the total occurrences of each letter in `s`. Then try every divisor `k` of `n` in increasing order. For a candidate, split `s` into `n/k` blocks of length `k` and require that each block contains exactly `1/(n/k)` of every total count: for every letter `c`, `block_count[c] * (n/k) == total[c]`. The first `k` that passes is the answer.

```text
n = len(s)
total = Counter(s)

for k in 1 .. n:
    if n % k != 0:
        continue
    ok = true
    for i in 0, k, 2k, ..., n - k:
        block = Counter(s[i .. i + k - 1])
        for c, v in total:
            if block[c] * (n // k) != v:
                ok = false
                break
        if not ok:
            break
    if ok:
        return k
return n
```

The check passes exactly when all blocks share one multiset: each block's counts are forced to be the total counts divided by the number of blocks, so any two blocks have identical counts. That multiset is a valid `t`, and every block is an anagram of it. Conversely, if `s` really is a concatenation of anagrams of some `t` of length `k`, then `k` divides `n` and each block is an anagram of `t`, so the check passes. Scanning divisors in increasing order therefore returns the minimum; `k = n` always passes, so the loop terminates with an answer.

## Complexity

- **Time:** `O(n * d(n))` worst case, where `d(n)` is the number of divisors of `n` - each candidate costs `O(n)` for the block counts plus `O(26)` per block, and there are at most `d(n)` candidates.
- **Space:** `O(26)` for the counters (the block counter holds at most 26 letters).

## Edge cases

- `n = 1`: the only divisor is 1, answer `1`.
- `"cdef"`: no smaller divisor passes, answer `4`.
- `"abba"`: `k = 2` gives blocks `ab` and `ba`, answer `2`.
- All one letter, e.g. `"aaaa"`: `k = 1` passes, answer `1`.
- `"abcbcacabbaccba"`: answer `3`.
