Choose exactly `k` distinct numbers from `1` to `9` whose sum is `n`, and list every such choice. The universe is tiny - only nine numbers - so the real work is enumerating combinations without duplicates and without wasting time on branches that cannot reach the target. The naive trap is to generate all subsets or all permutations and filter: permutations produce the same combination many times, and subsets of the wrong size still get built before being discarded.

## Approach

A depth-first search over the numbers in increasing order fixes both issues. `dfs(i, s)` decides the fate of number `i` with `s` still needed, maintaining a current list `t`:

- If `s == 0`, record `t` only if it has exactly `k` elements, then stop.
- Prune when `i > 9` (numbers exhausted), `i > s` (all remaining numbers are at least `i`, so the sum can only overshoot - every number is positive), or `len(t) >= k` (no room to add more).
- Otherwise branch: include `i` (append, recurse with `s - i` and `i + 1`, then pop) or exclude it (recurse with `s` and `i + 1`).

Because each recursive call moves to `i + 1`, a number is never reused, and because the include branch always precedes the exclude branch at a fixed position, each combination is generated exactly once in increasing order.

```text
ans = [], t = []
dfs(i, s):
    if s == 0:
        if len(t) == k: ans.append(copy of t)
        return
    if i > 9 or i > s or len(t) >= k:
        return
    t.append(i)
    dfs(i + 1, s - i)
    t.pop()
    dfs(i + 1, s)
dfs(1, n)
return ans
```

The invariant is that `dfs(i, s)` enumerates every subset of `{i, ..., 9}` that sums to `s`, by partitioning them into those containing `i` and those not. The prunes are safe: `i > s` cannot be fixed by larger positive numbers, `len(t) >= k` cannot be fixed by adding more, and `i > 9` is out of range. Hence every valid combination is recorded, and only combinations of size `k` summing to `n` are.

## Complexity

- **Time:** `O(2^9 * k)` in the worst case - at most all subsets of nine numbers, each recorded copy costing `O(k)` - effectively constant.
- **Space:** `O(9)` recursion depth and current list, plus the output.

## Edge cases

- `n` smaller than `1 + 2 + ... + k`: pruned immediately, `[]`.
- `n` larger than the maximum sum of `k` numbers, e.g. `k = 2, n = 60`: `[]`.
- `k = 9`: only `{1..9}` can qualify, so `n = 45` gives one combination.
- `n = 0`: recorded only if `k = 0`, which the constraints exclude.
- `k = 1`: any single number `n` in `1..9` is a valid combination.
