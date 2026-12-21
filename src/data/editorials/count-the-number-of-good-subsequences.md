Count non-empty subsequences of `s` in which every character that appears has the same frequency, modulo `10^9 + 7`. With length up to `10^4` there are `2^n` subsequences, so enumeration is hopeless; the structure to exploit is that a good subsequence is described by one shared frequency.

## The key observation

Fix the common frequency `f >= 1`. A good subsequence with that frequency chooses, for every character `c` whose total count `v` is at least `f`, either to include `f` of its `v` occurrences - `C(v, f)` choices - or to leave the character out - one choice. Characters with `v < f` must be left out. So the number of index-sets with frequency exactly `f` on every included character is `prod over c of (C(v_c, f) + 1)`, which counts the empty set once. Every non-empty good subsequence has a unique `f` (its common frequency), so summing `prod - 1` over `f = 1..max(v)` counts each exactly once.

## Approach

Precompute factorials and their modular inverses up to 10001 (maximum length plus one), so `C(n, k) = F[n] * G[k] * G[n-k] mod p` in constant time. Count letter occurrences, then loop `f` from 1 to the maximum count, multiply `(C(v, f) + 1)` over letters with `v >= f`, and accumulate `x - 1`.

```text
F[0] = 1
for i in 1..N-1: F[i] = F[i-1] * i % MOD
G[i] = inverse(F[i]) % MOD          # inverse factorial, Fermat
C(n, k) = F[n] * G[k] % MOD * G[n-k] % MOD

cnt = occurrences of each letter in s
mx = max(cnt)
ans = 0
for f in 1..mx:
    x = 1
    for v in cnt:
        if v >= f:
            x = x * (C(v, f) + 1) % MOD
    ans = (ans + x - 1) % MOD
return ans
```

For a fixed `f`, expanding the product counts exactly the index-sets in which every character appears `0` or `f` times: the factor for character `c` is the number of ways to decide that, and the choices are independent across characters. The single set with no characters is counted for every `f`, so `x - 1` removes it. Conversely, any non-empty good subsequence has a common frequency `f` and is one of the sets counted by the `f`-term and by no other term, so the sum is exactly the number of good subsequences. Fermat's little theorem gives `F[i]^(p-2) = 1/F[i]` modulo the prime `p` because `i < p`, so the combination formula is exact mod `p`.

## Complexity

- **Time:** `O(N log MOD + 26 * maxfreq)` - precomputing the inverse factorials by exponentiation dominates, and the double loop is at most `26 * n`.
- **Space:** `O(N)` for the two factorial tables.

## Edge cases

- One distinct character (`"aaa"`): every non-empty subsequence is good, `2^3 - 1 = 7`.
- All characters distinct (`"abcd"`): only `f = 1`, giving `2^4 - 1 = 15`.
- The character with the maximum count limits the range of `f`.
- `f` beyond the maximum count gives `x = 1` and contributes 0, which is why the loop stops.
- Modular subtraction: `(ans + x - 1)` must stay non-negative before the final `% MOD`.
- `MOD` is prime and larger than any `n <= 10^4`, so every factorial is invertible.
