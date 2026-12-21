Given `s` up to $10^5$, pick two non-overlapping palindromic substrings of odd length and maximize the product of their lengths. The naive trap is to expand around every center and keep all palindromes - there can be $O(n^2)$ of them. We need all maximal odd palindromes in linear time, then a sweep that picks the best pair.

## The key observation

Manacher's algorithm computes, for every center $i$, the radius $h[i]$ of its maximal odd palindrome $[i-h[i], i+h[i]]$ in $O(n)$: it reuses the mirror radius inside the current rightmost palindrome and then expands naively, and the total expansion is linear. Every odd palindrome is centered somewhere and is obtained from that maximal one by shrinking one character from each side - decreasing the length by $2$ while moving both endpoints inward by one. So if a palindrome of length $L$ ends at index $e$, a palindrome of length $L-2$ ends at $e-1$. Propagating "longest palindrome ending here" right to left fills in all shorter palindromes; the same works for "longest starting here" left to right.

## Approach

1. Run odd Manacher to get $h$.
2. Seed `pref[i + h[i]]` and `suf[i - h[i]]` with $2h[i]+1$.
3. Propagate: for $i$ from $1$ to $n-1$, `pref[n-1-i] = max(pref[n-1-i], pref[n-i] - 2)` and `suf[i] = max(suf[i], suf[i-1] - 2)`.
4. Turn them into true prefix/suffix maxima: `pref[i] = max(pref[i-1], pref[i])` and `suf[n-1-i] = max(suf[n-1-i], suf[n-i])`.
5. For each split $i \in [1, n-1]$, multiply `pref[i-1]` by `suf[i]` and keep the maximum.

```text
h = odd Manacher radii of s
pref = suf = [0] * n
for i in 0..n-1:
    L = 2 * h[i] + 1
    pref[i + h[i]] = max(pref[i + h[i]], L)
    suf[i - h[i]] = max(suf[i - h[i]], L)
for i in 1..n-1:
    pref[n - 1 - i] = max(pref[n - 1 - i], pref[n - i] - 2)
    suf[i] = max(suf[i], suf[i - 1] - 2)
for i in 1..n-1:
    pref[i] = max(pref[i - 1], pref[i])
    suf[n - 1 - i] = max(suf[n - 1 - i], suf[n - i])
return max(pref[i - 1] * suf[i] for i in 1..n-1)
```

After the propagation, `pref[e]` is the longest odd palindrome ending exactly at $e$: every stored value comes from a real palindrome by shrinking, and every odd palindrome shrinks from its center's maximal one, so nothing is missing. The prefix maximum then makes `pref[i]` the best palindrome inside $[0, i]$, and symmetrically `suf[i]` the best inside $[i, n-1]$. For a fixed split the two are disjoint, so every candidate product is achievable. Conversely, any non-overlapping pair has some split between its members, and at that split each side's best is at least that member, so the maximum over splits is at least the optimal product. Hence it equals the optimum.

## Complexity

- **Time:** $O(n)$ - Manacher plus three linear sweeps.
- **Space:** $O(n)$ - the radii and the two arrays.

## Edge cases

- `n = 2` with distinct characters: two single-character palindromes, product $1$.
- `n = 2` with `"aa"`: the even palindrome is not allowed, so still $1$.
- A single character is an odd palindrome of length $1$, so the answer is never below $1$.
- `s = "aaaaa"`: the best is $3 \times 1 = 3$.
