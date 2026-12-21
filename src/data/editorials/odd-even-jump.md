Starting from an index, jumps alternate: the first (odd) jump goes to the smallest value greater than or equal to the current one, the second (even) jump to the largest value less than or equal to it, always strictly forward, breaking value ties toward the smallest index. An index is good if some number of jumps - possibly zero - reaches the last index. Count the good starting indices for `n` up to `2 * 10^4`. The naive trap is simulating each start with a linear scan for its next jump: `O(n^2)` work that also tends to get the tie-breaking wrong.

## The key observation

The destination depends only on `(index, jump parity)`, so the array defines a functional graph whose edges all go strictly right. That makes dynamic programming from the right end valid: compute `next[i][parity]` once with an ordered map from value to index, then memoize reachability.

## Approach

1. Scan `i` from `n-1` down to `0`, maintaining a sorted map from value to index.
2. Odd jump (parity 1): the ceiling entry of `arr[i]` - the smallest key `>= arr[i]`.
3. Even jump (parity 0): the floor entry of `arr[i]` - the largest key `<= arr[i]`.
4. Then store `arr[i] -> i`, overwriting any equal value.
5. `dfs(i, parity)` with memo: `1` at the last index, `0` if there is no next index, else `dfs(next, parity xor 1)`.
6. Sum `dfs(i, 1)` over all `i`, since every start begins with an odd jump.

```text
for i from n-1 down to 0:
    hi = map.ceiling(arr[i]); next[i][1] = hi ? hi.index : -1
    lo = map.floor(arr[i]);   next[i][0] = lo ? lo.index : -1
    map[arr[i]] = i

memo = {}
dfs(i, p):
    if i == n-1: return 1
    if next[i][p] == -1: return 0
    if (i, p) in memo: return memo[(i, p)]
    memo[(i, p)] = dfs(next[i][p], p xor 1)
    return memo[(i, p)]

return sum(dfs(i, 1) for i in 0 .. n-1)
```

The ordered map contains exactly the positions to the right of `i`, so ceiling and floor implement the value rules. Overwriting equal values with the smaller index implements the tie-break: the rightmost duplicate is inserted first and later replaced by every smaller index. Indices strictly increase along jumps, so the recursion cannot cycle, and memoization returns `1` exactly when some legal jump sequence reaches `n-1`. Summing the odd-parity states counts each good starting index once.

## Complexity

- **Time:** `O(n log n)` - one sorted-map lookup and insert per index, plus `O(1)` per memoized state (two states per index).
- **Space:** `O(n)` for `next`, the memo table and the map.

## Edge cases

- `n == 1`: the only index is already at the end, answer `1`.
- All values equal: jumps stay within the equal-value group, targeting its smallest index.
- Strictly increasing or strictly decreasing arrays: still fine, some indices run out of legal jumps.
- Duplicate values: the tie-break must pick the smallest index.
- An index with no legal jump: not good.
