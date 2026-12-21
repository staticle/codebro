`word` is a lowercase string and `forbidden` is a list of patterns. A string is valid when none of its substrings equals a forbidden pattern, and we need the longest valid substring of `word`. With `word` up to $10^5$ characters, checking all $O(n^2)$ substrings against all patterns is hopeless - but every forbidden pattern has length at most 10, and that bound is the whole solution.

## The key observation

Maintain a window `[i, j]` that is always valid and always as long as possible for its right end. When the right end moves to `j`, the window `[i, j-1]` was valid, so any newly created forbidden substring must end exactly at `j`. And since every pattern is at most 10 characters, only substrings ending at `j` with length 1..10 need checking. That is at most 10 hash-set lookups per step.

## Approach

- Put `forbidden` in a hash set.
- For each `j` from 0 to `n-1`, scan starts `k` from `j` downwards while `k > max(j - 10, i - 1)` - substrings of length at most 10 that start inside the current window.
- If `word[k..j]` is forbidden, the window cannot start at or before `k`: set `i = k + 1` and stop scanning.
- Update `ans = max(ans, j - i + 1)`.

```text
s = set(forbidden)
ans = 0
i = 0
for j from 0 to n - 1:
    for k from j down to max(j - 10, i - 1) + 1:
        if word[k..j] in s:
            i = k + 1
            break
    ans = max(ans, j - i + 1)
return ans
```

The invariant is stronger than validity: after step `j`, every substring ending at `j` with start at least `i` is valid, and every start below `i` is invalid. At step `j`, the scan visits starts from the largest downward; the first forbidden hit at `k` means every start at most `k` is invalid (the occurrence `[k, j]` lies inside), while every start greater than `k` was already checked and is clean - so `i = k + 1` is exactly the smallest valid start. If no hit occurs, `i` was already minimal. Every valid substring ends at some `j` and cannot start before `i`, so `j - i + 1` at each step is the longest valid substring ending there, and the maximum over `j` is the global answer.

## Complexity

- **Time:** $O(n \cdot 10) = O(n)$ - at most 10 checks per right end, each an $O(1)$ average hash lookup.
- **Space:** $O(\sum |f|)$ for the set of forbidden patterns.

## Edge cases

- A single-character forbidden pattern: the window jumps past that character (`i = j + 1`), briefly empty.
- Every character forbidden: the answer is `0` - the empty substring is valid.
- No forbidden pattern occurs: the answer is `n`.
- Duplicate patterns in `forbidden`: the set absorbs them.
- A forbidden pattern longer than the remaining window: never matched, no effect.
- Patterns of exactly length 10 are still checked, because the bound is `k > j - 10`, i.e. `k >= j - 9` gives lengths up to 10.
