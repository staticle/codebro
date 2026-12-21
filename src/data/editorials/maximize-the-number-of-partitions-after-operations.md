You may change at most one character of `s`, then repeatedly cut the longest prefix that contains at most `k` distinct characters and delete it. The goal is the maximum number of pieces, and `s` can have 10^4 characters. The naive trap is to try every single change (26 options per index) and re-simulate the whole greedy cut, which is `O(26 n^2)` - the simulation repeats identical suffix work for every choice.

## The key observation

The cutting rule is deterministic: once the string is fixed, every boundary is forced, so the process is just a left-to-right scan that starts a new partition whenever the next character would make the current one hold `k + 1` distinct letters. While scanning, only the *set* of letters in the open partition matters, which fits in a 26-bit mask - not their order. And since only one index changes, suffix behaviour repeats, so states `(index, mask, changeUsed)` can be memoized.

## Approach

- Define `dfs(i, mask, t)`: the best number of partitions for `s[i:]` when the open partition already contains the letters of `mask` and `t = 1` if the change is still available.
- If `i == n`, return `1` - the open partition still counts.
- Let `bit` be the bit of `s[i]` and `nxt = mask | bit`.
  - If `nxt` has more than `k` bits, `s[i]` cannot join: cut before it and recurse with `1 + dfs(i + 1, bit, t)`.
  - Otherwise recurse with `dfs(i + 1, nxt, t)`.
- If `t == 1`, repeat both transitions for every letter `0..25` in place of `s[i]`, with `t = 0`, and take the maximum.
- The answer is `dfs(0, 0, 1)`.

```text
dfs(i, mask, t):
    if i == n: return 1
    bit = 1 << (s[i] - 'a')
    nxt = mask | bit
    if popcount(nxt) > k: ans = 1 + dfs(i+1, bit, t)
    else:                  ans = dfs(i+1, nxt, t)
    if t == 1:
        for c in 0..25:
            nxt = mask | (1 << c)
            if popcount(nxt) > k: ans = max(ans, 1 + dfs(i+1, 1 << c, 0))
            else:                  ans = max(ans, dfs(i+1, nxt, 0))
    return ans
```

The invariant is that `dfs` returns the maximum number of partitions of the suffix given the exact open-partition mask and the remaining change budget. Cutting as late as possible is forced, not a choice: a shorter cut would leave more letters in the next partition, which can only make it overflow sooner, so the greedy boundary is optimal for any fixed string. The recursion enumerates every legal string within one substitution - either keep `s[i]`, or substitute it with one of 26 letters and spend the change - and takes the best continuation; memoization is valid because the future depends only on `(i, mask, t)`.

## Complexity

- **Time:** `O(n * 26^2)` - at most `2 * 27` states per index (a single substitution shifts each greedy boundary by at most one position, so only a couple of window masks are reachable), each with 26 transitions.
- **Space:** `O(n * 26)` for the memo table plus `O(n)` recursion depth.

## Edge cases

- `k >= 26`: no cut is ever possible, answer `1`.
- `k = 1`: every change of a repeated letter can split a run, e.g. `"xxyz"` gives `4`.
- `n = 1`: answer `1`, the change is irrelevant.
- Changing a letter to itself is equivalent to not changing, and both are covered.
- The change need not be used - the unchanged transition stays a candidate.
