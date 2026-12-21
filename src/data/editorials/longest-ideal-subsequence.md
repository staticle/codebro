Longest subsequence where every two adjacent letters differ by at most `k` positions in the alphabet, non-cyclically. With $n$ up to $10^5$, the LIS-style double loop comparing every pair of indices is $O(n^2)$ - the naive trap. The alphabet is the small dimension here: only 26 letters, so the best predecessor for a new character can be summarized per letter.

## The key observation

If a subsequence ends at index $p$ with letter $b$, extending it with `s[i] = a` is allowed iff $|a - b| \le k$. Among all occurrences of $b$, only the one with the largest `dp` matters. And the latest occurrence always has the largest `dp`: when a later occurrence of $b$ is processed, the earlier one is itself a valid predecessor at distance 0, so its `dp` is at least the earlier `dp` plus one. Keeping just the last index per letter is therefore lossless.

## Approach

`dp[i]` is the longest ideal subsequence ending exactly at `i`, and `last[c]` is the latest index of letter `c`. For each $i$, try every letter `b` within `k` of `s[i]`; if `b` was seen, `dp[i] = max(dp[i], dp[last[b]] + 1)`. Then record `last[s[i]] = i` - after the extension step, since a character must not extend itself.

```text
dp = [1] * n
last = {s[0]: 0}
for i = 1 .. n-1:
    for b in 'a' .. 'z':
        if abs(s[i] - b) > k: continue
        if b in last:
            dp[i] = max(dp[i], dp[last[b]] + 1)
    last[s[i]] = i
return max(dp)
```

Invariant: after processing $i$, `dp[i]` is the exact optimum for subsequences ending at $i$. Any predecessor must be an index $j < i$ whose letter is within $k$; for each such letter the best $j$ is the latest occurrence, by the observation above. Taking the maximum over all allowed letters therefore covers every predecessor and picks the best. The answer is the maximum over all endpoints, since an optimal subsequence ends somewhere.

## Complexity

- **Time:** $O(26n) = O(n)$ - a constant alphabet scan per character.
- **Space:** $O(n)$ for `dp` plus $O(26)$ for `last`; only the per-letter best is really needed, so $O(26)$ suffices.

## Edge cases

- `k = 0`: only equal letters may be adjacent, so the answer is the maximum frequency of a single letter (`"aba"` gives `2`).
- `k = 25`: every pair of letters is allowed, so the answer is `n`.
- A single character returns `1`.
- The alphabet is not cyclic: `'a'` and `'z'` are 25 apart, not 1.
- Letters not yet seen are skipped by the `b in last` check.
