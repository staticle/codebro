We must enumerate every binary string of length `n` with no two adjacent `'1'`s whose cost — the sum of the indices holding a `'1'` — is at most `k`. With `n <= 12` there are at most `2^12` strings, so generating them all and filtering would pass, but the trap is treating the cost as an after-the-fact check and ignoring that the search itself can reject prefixes. The reference solution grows strings left to right and never recurses into a prefix that can no longer be completed within budget.

## The key observation

Cost is a running sum: placing a `'1'` at index `i` adds exactly `i`, and indices only increase as the string grows. So a prefix with running cost `tot` that places a `'1'` at index `i` with `tot + i > k` can never lead to a valid string — every completion of it costs at least `tot + i`. The adjacency rule is local too: a `'1'` is allowed only when the previous character is `'0'`.

## Approach

Run a DFS over positions with the running cost. Always place `'0'` at position `i` and recurse. Place `'1'` only when the previous character is `'0'` (or the string is empty) and `tot + i <= k`; recurse with `tot + i`. When `i` reaches `n`, join the placed characters and record them.

```text
dfs(i, tot):
    if i == n: record the string built so far; return
    place '0' at position i
    dfs(i + 1, tot)
    remove the character
    if (i == 0 or previous character is '0') and tot + i <= k:
        place '1' at position i
        dfs(i + 1, tot + i)
        remove the character
```

Every prefix the DFS builds satisfies adjacency by construction, so no invalid string is ever recorded, and the cost check only fires on placements that would overshoot. A recorded string has cost at most `k` because `tot` at the leaf is the exact cost and every `'1'` was placed only while `tot + i <= k`. Conversely, no valid string is lost: each of its prefixes satisfies both the adjacency rule and the cost bound (a prefix's cost is at most the whole string's), so no branch leading to a valid string is ever pruned, and each valid string corresponds to exactly one branch path. Placing `'0'` before `'1'` emits results in lexicographic order, which the problem allows in any order.

## Complexity

- **Time:** `O(n · V)` where `V` is the number of valid strings; `V` is at most the Fibonacci count of strings without adjacent `'1'`s (377 for `n = 12`), and pruning only reduces it.
- **Space:** `O(n)` for the path and the recursion stack.

## Edge cases

- `n = 1`: both `"0"` and `"1"` are valid, since a `'1'` at index 0 costs 0.
- `k = 0`: only `'1'`s at index 0 survive; the all-zero string is always emitted.
- `k = n(n-1)/2`, the largest possible cost: the budget check never fires and the answer is exactly the strings without adjacent `'1'`s.
- The output is never empty: the all-zero string always has cost 0.
- Pruning is per placement, not per string, so a prefix can still be extended with `'0'` after a `'1'` branch was skipped.
