Count the substrings of a binary string that contain the same number of `0`s and `1`s with each symbol grouped into one consecutive block. The constraint that matters is that both conditions must hold at once: `"0011"` qualifies, but `"0101"` does not even though its counts are equal. The naive trap is enumerating substrings and checking counts, which is $O(n^2)$ or worse, or counting only balanced parentheses-style prefixes and ignoring the grouping requirement.

## The key observation

A valid substring crosses exactly one boundary between runs of equal characters. If it spanned three runs, the middle symbol would appear in two separated pieces, violating the grouping rule. Across a boundary with a run of length `a` on the left and `b` on the right, the valid substrings are exactly a suffix of the left run and a prefix of the right run of some common length $L \le \min(a, b)$. There are therefore $\min(a, b)$ valid substrings for that pair of runs.

## Approach

The reference solution scans the run lengths once.

1. Start at index `i`, find the end `j` of the run by advancing while the character is unchanged.
2. The current run length is `cur = j - i`.
3. Add `min(prev, cur)` to the answer, where `prev` is the previous run's length (initially `0`, which correctly contributes nothing for the first run).
4. Set `prev = cur`, move `i` to `j`, and repeat.

```text
ans = 0; prev = 0; i = 0
while i < n:
    j = i + 1
    while j < n and s[j] == s[i]:
        j += 1
    cur = j - i
    ans += min(prev, cur)
    prev = cur
    i = j
return ans
```

Every valid substring is counted exactly once: it belongs to exactly one adjacent run pair, and for that pair it is one of the $\min(a, b)$ suffix/prefix combinations, all of which are distinct substrings by position (equal text at different positions counts separately, which the sum naturally does). Nothing is double-counted because a substring has a unique left run and right run. Summing over all run pairs therefore equals the total, and the scan is linear.

## Complexity

- **Time:** $O(n)$ - each character is examined as part of exactly one run.
- **Space:** $O(1)$ - only `prev`, `cur` and the answer are kept.

## Edge cases

- All characters identical: one run, `prev = 0`, answer `0`.
- Fully alternating string of length `n`: every run has length `1`, each pair contributes `1`, answer `n - 1`.
- Single character: the loop runs once and returns `0`.
- Very unequal runs, e.g. `"0001"`: contributes `min(3, 1) = 1`.
- Long strings up to $10^5$: linear scan with constant extra space.
