Two equal-length strings are given, and we must decide whether the second can be produced from the first by repeatedly splitting a string into two non-empty parts and optionally swapping them before scrambling each part further. The naive trap is to generate scrambles: the number of distinct split-and-swap sequences grows exponentially, and most of them repeat the same substrings. What we actually need is a yes/no answer for substrings, which is a natural fit for memoized recursion.

## The key observation

If `s1` is scrambled into `s2`, look at the top-level split of `s1` into `x + y`. After the optional swap and the recursive scrambling, `s2` is either `scramble(x) + scramble(y)` or `scramble(y) + scramble(x)`. So for every split length `h` there are exactly two arrangements to test, and each test is the same problem on smaller strings.

## Approach

Define `dfs(i, j, k)` as: is `s2[j .. j+k)` a scramble of `s1[i .. i+k)`? For `k == 1` the answer is just character equality. For larger `k`, try every split `h` from 1 to `k-1`:

- No swap: the first `h` characters correspond, and so do the remaining `k-h`.
- Swap: the first `h` of `s1` correspond to the last `h` of `s2`, and the last `k-h` of `s1` to the first `k-h` of `s2`.

Memoize on `(i, j, k)`; the same interval pair is reached through many different split histories.

```text
dfs(i, j, k):
    if k == 1:
        return s1[i] == s2[j]
    for h in 1..k-1:
        if dfs(i, j, h) and dfs(i + h, j + h, k - h):
            return true
        if dfs(i + h, j, k - h) and dfs(i, j + k - h, h):
            return true
    return false

return dfs(0, 0, len(s1))
```

The proof is by induction on `k`. If a branch succeeds, both pairs of substrings are mutually scrambleable by induction, so we can split `s1` at `h`, swap or not as the branch dictates, scramble each part accordingly, and obtain `s2`. Conversely, take any valid scramble sequence from `s1` to `s2`; its first split has some length `h`, and it either kept or swapped the halves. Each half is then a scramble of the corresponding part of `s2`, so one of the two tested arrangements succeeds by induction. The base case is a single character. Memoization only caches values that the unmemoized recursion would recompute, so it does not change the answer.

## Complexity

- **Time:** `O(n^4)` worst case - `O(n^3)` states `(i, j, k)`, each trying up to `O(n)` splits.
- **Space:** `O(n^3)` for the memo table, plus `O(n)` recursion depth.

With `n <= 30` this is small; a quick character-count check between the two substrings would prune more, but the memoized recursion is already sufficient.

## Edge cases

- Length 1: returns whether the single characters match.
- Identical strings: every split has a matching no-swap branch, so `true`.
- Same letters but not scrambleable, such as `"abcde"` and `"caebd"`: the recursion exhausts all splits and returns `false`.
- Repeated letters: the two branches may both look plausible, which is exactly why memoization pays off.
- A swap at the root: covered by the second branch without any special case.
