Given a palindromic string `s` of up to 10^4 letters and `k <= 10^6`, return the `k`-th lexicographically smallest palindromic permutation, or `""` if fewer than `k` exist. Different index permutations producing the same string count once. Generating permutations is impossible, and counting them exactly is unnecessary: we only ever compare counts against `k`, so every count can be capped once it passes `k`.

## The key observation

A palindrome is determined by its first half: the half is an arrangement of the multiset `{c: count(c) / 2}` and the single odd letter (if any) is forced into the middle. Lexicographic order of palindromes is exactly lexicographic order of their halves, so the problem is "the `k`-th arrangement of the half multiset". The number of arrangements is the multinomial `remaining! / product(count!)`, computed incrementally as a product of binomials `C(remaining, count)`.

## Approach

- Count the letters, collect the half counts and the middle letter.
- `count_permutations(counts)` computes the multinomial, capping the result at `limit = 1_000_001`: since `k <= 10^6`, any capped value is still larger than any rank we compare against, so the decisions stay exact while numbers stay small.
- If `k` exceeds the total, return `""`.
- Build the half greedily. For each position, try letters from `a` upward: consume one, count the completions of the rest. If that block is at least the current rank, keep the letter. Otherwise subtract the block size from the rank and restore the letter.

```text
limit = 1_000_001
half = [freq[c] / 2 for c in 26 letters]
mid = the letter with odd frequency, or none

count_permutations(counts):
    remaining = sum(counts)
    result = 1
    for c in counts:
        if c == 0: continue
        result *= C(remaining, c)   // built step by step, stop at limit
        if result >= limit: return limit
        remaining -= c
    return result

if k > count_permutations(half): return ""
rank = k
left = []
for pos in 0 .. len(half) - 1:
    for letter in 'a' .. 'z':
        if half[letter] == 0: continue
        half[letter] -= 1
        ways = count_permutations(half)
        if ways >= rank:
            left.append(letter)
            break
        rank -= ways
        half[letter] += 1
return left + mid + reverse(left)
```

The invariant is that `rank` is the rank of the target among all arrangements of the current remaining multiset. Arrangements are grouped by first letter in alphabetical order, and a group's size is the number of arrangements of the rest. Skipping a group subtracts its size, preserving the rank inside the chosen group; selecting a letter restores the invariant for the suffix. At the end the multiset is empty and `rank` is `1`. The middle and the mirrored half are forced, so the result is the wanted palindrome.

## Complexity

- **Time:** `O(26^2 * n)` worst case - at most one multinomial count per tried letter (26 per half position), each doing 26 letter iterations with an inner product that stops at the cap, so a constant amount of work per count. For the fixed alphabet this is linear in `n`.
- **Space:** `O(n)` for the output plus `O(26)` counters.

## Edge cases

- `"aa", k = 2`: only one palindrome exists, return `""`.
- `"abba", k = 2`: halves are `"ab"` and `"ba"`, output `"baab"`.
- `"bacab", k = 1`: output `"abcba"`.
- Single character: the half is empty, the middle is the character; `k = 1` returns it, `k = 2` returns `""`.
- A capped count: it is `limit > k`, so every comparison is unchanged.
- `k` exactly equal to the total: the last arrangement is selected, no off-by-one.
