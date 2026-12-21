Count `n`-digit integers - no leading zero - whose digits can be rearranged into a palindrome divisible by `k`. With `n <= 10` there are up to 9 billion candidates, so testing each number is hopeless; even enumerating all `n`-digit palindromes directly is wasteful compared to generating them from their first half. The key is to stop thinking about numbers and start thinking about digit multisets.

## The key observation

A number is good exactly when its digit multiset admits some arrangement that is an `n`-digit palindrome divisible by `k`. So generate palindromic arrangements directly, and for every multiset produced count all `n`-digit permutations without a leading zero. Two different palindromes can share a multiset, so deduplicate by the sorted digit string before counting.

## Approach

- Precompute factorials up to `n`.
- A palindrome is determined by its first `ceil(n/2)` digits. Iterate `i` from `base = 10^((n-1)/2)` to `base*10 - 1`; `str(i)` has exactly that many digits and its first digit is nonzero, so the palindrome will not start with zero.
- Mirror it: `s += reverse(s)[n % 2:]` - the slice removes the duplicated middle digit when `n` is odd.
- Skip if `int(s) % k != 0`.
- Canonicalize `t = sorted(s)`; skip if already seen, otherwise record it.
- Count distinct permutations of the multiset with no leading zero: there are `n! / prod(cnt[d]!)` in total, of which `cnt[0] * (n-1)! / prod(cnt[d]!)` start with zero, leaving `(n - cnt[0]) * (n-1)! / prod(cnt[d]!)`.
- Add that count to the answer.

```text
fac[i] = i!
ans = 0; seen = set()
base = 10^((n-1)/2)
for i in [base, base*10):
    s = str(i)
    s += reverse(s)[n % 2:]
    if int(s) % k != 0: continue
    t = sorted(s)
    if t in seen: continue
    seen.add(t)
    cnt = digit counts of t
    ans += (n - cnt[0]) * fac[n-1] / prod(fac[cnt[d]] for d in 0..9)
return ans
```

Every generated `s` is an `n`-digit palindrome - nonzero first digit by construction - and the ones that reach the counting stage are divisible by `k`. Conversely every `n`-digit k-palindromic number is generated: its first half lies in the iteration range and its mirror reconstructs it exactly. Permutations of a multiset are counted by the multinomial formula, and the leading-zero subtraction removes precisely the invalid arrangements. Summing over distinct multisets counts each good number once, since a number has exactly one multiset.

## Complexity

- **Time:** `O(9 * 10^((n-1)/2) * n log n)` - for `n = 10` about 90,000 candidates, each sorted and counted in `O(n log n)`.
- **Space:** `O(n)` per candidate plus the set of distinct multisets.

## Edge cases

- `n = 1`: the range starts at 1, so `0` is never generated; single digits are their own palindromes.
- Repeated digits: the multinomial denominator handles them.
- `k = 1`: every palindrome qualifies, and the answer is the number of multisets with a palindromic arrangement.
- Digits with no zero: the leading-zero term vanishes and the count is `n * (n-1)! / prod`.
- Multisets containing zeros: the `(n - cnt[0])` factor is essential.
- The references accumulate in 64-bit (`long` in Java, `long long` in C++), though the largest count for `n <= 10` is about `4.1 * 10^7`, which still fits a 32-bit integer.
