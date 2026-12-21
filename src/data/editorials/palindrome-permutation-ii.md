List every distinct palindromic permutation of `s`, with `|s| <= 16`. The naive trap is generating all permutations and filtering for palindromes: 16! is about $2 \times 10^{13}$, and repeated letters would produce duplicates needing extra deduplication. Better: a palindrome is determined by its left half, so enumerate distinct left halves only.

## Approach

1. Count the characters.
2. If two or more counts are odd, no palindrome exists - return `[]`.
3. If one count is odd, it must be the middle character; use it as the seed and reduce its count by one.
4. `dfs(t)`: if `t` has length `n`, record it. Otherwise, for each character with remaining count at least 2, subtract 2, recurse with `c + t + c`, then restore 2.
5. Start from the middle seed, which is `""` for even `n`.

```text
cnt = counts(s)
mid = ""
for c, v in cnt:
    if v % 2 == 1:
        if mid != "": return []
        mid = c
        cnt[c] -= 1

ans = []
dfs(t):
    if len(t) == len(s):
        ans.push(t)
        return
    for c in cnt:
        if cnt[c] > 1:
            cnt[c] -= 2
            dfs(c + t + c)
            cnt[c] += 2

dfs(mid)
return ans
```

Any palindrome equals `half + middle + reverse(half)`, so it is uniquely determined by the multiset used in its left half. The DFS chooses, at each level, which character occupies the next symmetric pair; counts decrease by exactly 2, so the left half consumes exactly what was chosen, and two different choice sequences produce different left halves - no duplicates, because counts distinguish characters rather than positions. The length check ensures exactly `n` characters. The odd-count test is necessary and sufficient as in the previous problem, so `[]` is returned exactly when nothing exists.

## Complexity

- **Time:** `O(P · n²)` with immutable string concatenation, where `P` is the number of answers and `n` the length - `O(P · n)` output size and `P <= 8! = 40320` at `n = 16`; counting is `O(n)`.
- **Space:** `O(n)` recursion depth plus the output.

## Edge cases

- Even length with an odd count: `[]`, since the middle would need a character but length parity forbids it.
- `"aabb"`: `["abba", "baab"]`.
- `"abc"`: `[]`, two odd counts.
- `"aaaa"`: `["aaaa"]`, one answer despite many arrangements.
- `n = 1`: `[s]`.
