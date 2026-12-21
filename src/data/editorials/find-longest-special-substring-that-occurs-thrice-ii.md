A **special** substring is a block of one repeated character, so every candidate is fully described by a character and a length. The string can have $5 \cdot 10^5$ characters, which rules out enumerating substrings or maintaining counts for every special string - a single long run already contains $O(n^2)$ special substrings. The trap is to test lengths independently, or to forget that occurrences of the same character may overlap.

## Approach

Binary search the answer length $x$ and test feasibility with one linear scan. Inside a maximal run of equal characters of length $L$, the string $c^x$ starts at every position except the last $x-1$ of the run, so it occurs exactly $\max(0, L - x + 1)$ times - overlapping occurrences count because their start indices differ. Summing over all runs of character $c$ gives the total number of occurrences of $c^x$, and $x$ is feasible when some character reaches three. Feasibility is monotone: an occurrence of $c^x$ contains an occurrence of $c^{x'}$ at the same start for every $x' \le x$, so if $x$ works every shorter length works. The reference binary searches with the upper-mid variant and maps the final $0$ to $-1$.

```text
check(x):
    cnt = 26 zeros
    i = 0
    while i < n:
        j = i + 1
        while j < n and s[j] == s[i]: j += 1
        cnt[s[i]] += max(0, (j - i) - x + 1)
        i = j
    return max(cnt) >= 3

l = 0; r = n
while l < r:
    mid = (l + r + 1) / 2      # upper mid
    if check(mid): l = mid
    else: r = mid - 1
return -1 if l == 0 else l
```

The run scan partitions `s` exactly once per check, so each run contributes its exact count for every character. The binary-search invariant is that no length above $r$ is feasible, while $l$ is the largest length proven feasible (the sentinel $0$ means none): initially $r = n$ and nothing is known, and each step discards only lengths proven infeasible or keeps a proven feasible one. The upper-mid choice guarantees progress when $l$ and $r$ differ by one. At the end $l$ is the maximum feasible length; $0$ means no special substring occurs at least thrice.

## Complexity

- **Time:** $O(n \log n)$ - each check is a single $O(n)$ pass and the search performs $O(\log n)$ checks.
- **Space:** $O(1)$ - one fixed 26-entry counter array.

## Edge cases

- `"abcdef"`: every run has length 1, so even $x = 1$ gives at most one occurrence per character - answer $-1$.
- `"aaaa"`: the run of length 4 gives three occurrences of `"aa"` but only two of `"aaa"` - answer 2.
- `"aaa"`: `"a"` occurs thrice, `"aa"` twice - answer 1.
- Overlapping occurrences are distinct, as in the `"aaaa"` example.
- Runs of the same character separated by other characters are summed together, since their occurrences are all occurrences of the same special string.
- $n = 3$: the smallest allowed input; the answer is 1 only when some character appears three times.
