Split `nums` into contiguous subarrays, each with `gcd(first, last) > 1`, using as few pieces as possible; return `-1` if no split exists. `n` is at most 1000. The naive trap is greedy: taking the longest valid prefix fails because a longer first piece can strand the suffix - `[2, 6, 1, 3]` greedily gives `[2, 6]`, and then `1` cannot start any valid piece, while `[2] | [6, 1, 3]` works (`gcd(6, 3) = 3`). Enumerating all splits is exponential.

## The key observation

A subarray's validity depends only on its two endpoints. So from a start `i`, every end `j` with `gcd(nums[i], nums[j]) > 1` is a legal first piece, and what remains is the same problem on the suffix starting at `j + 1` - an optimal-substructure DP on one index.

## Approach

Memoize `dfs(i)` = minimum pieces to split `nums[i..]`:

- `i >= n`: `0`.
- Otherwise try every `j >= i` with `gcd(nums[i], nums[j]) > 1` and keep `1 + dfs(j + 1)`.
- Return the best, or infinity if nothing works; the caller maps infinity to `-1`.

```text
dfs(i):
    if i >= n:
        return 0
    best = infinity
    for j in i..n-1:
        if gcd(nums[i], nums[j]) > 1:
            best = min(best, 1 + dfs(j + 1))
    return best

answer = dfs(0)
return answer if answer < infinity else -1
```

`dfs(i)` returns the minimum number of pieces for the suffix by induction on `n - i`: the first piece of any valid split is `[i..j]` for some `j` with the gcd condition, and the rest of that split is a valid split of the suffix, which the recursive call optimizes. Conversely every legal `j` combined with an optimal suffix produces a valid split. So the minimum over `j` is exact, and `-1` is returned exactly when no complete split exists.

## Complexity

- **Time:** `O(n^2 log V)` - `O(n^2)` endpoint pairs, each with a gcd costing `O(log V)`, `V` the maximum value.
- **Space:** `O(n)` - the memo table and the recursion stack.

## Edge cases

- A single element `x`: `gcd(x, x) = x`, so the answer is `1` if `x > 1` and `-1` if `x = 1`.
- A `1` can never start a piece (`gcd(1, y) = 1`), so it must be interior: `[2, 1, 2]` -> `1`, while `[1, 2]` -> `-1`.
- All elements greater than `1`: singletons always work, so the answer is at most `n`.
- Repeated values: `gcd(x, x) = x > 1` for `x > 1`, so equal endpoints are always compatible.
- `n = 1000`: the quadratic DP is fine; the recursion depth is at most `n`.
