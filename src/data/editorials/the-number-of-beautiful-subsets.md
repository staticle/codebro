`nums` holds positive integers and `k` is positive; a subset is beautiful when no two chosen values differ by exactly `k`, and we count non-empty beautiful subsets. Subsets are distinguished by indices, so equal values at different positions are separate elements. With `n <= 18` there are only `2^18` index subsets, so enumeration is feasible; the naive trap is materializing every subset and re-checking it against a set, and value-based DP quietly breaks on duplicates. The reference enumerates with backtracking and prunes as soon as a choice would violate the condition.

## Approach

Run a DFS over indices with a frequency counter of the values chosen so far. At index `i`:

- Skipping `nums[i]` is always allowed: recurse with `i + 1`.
- Taking `nums[i]` is allowed only if neither `nums[i] + k` nor `nums[i] - k` is already chosen. Then bump `cnt[nums[i]]`, recurse, and decrement.

At `i == n` a subset is complete; count it. Initialize `ans = -1` so the empty subset, which the DFS also reaches, cancels out.

```text
ans = -1
cnt = counter of chosen values
dfs(i):
    if i == len(nums):
        ans += 1
        return
    dfs(i + 1)                 // skip nums[i]
    if cnt[nums[i] + k] == 0 and cnt[nums[i] - k] == 0:
        cnt[nums[i]] += 1
        dfs(i + 1)             // take nums[i]
        cnt[nums[i]] -= 1
dfs(0)
return ans
```

The DFS visits every index subset exactly once, since each index is independently skipped or taken. The guard accepts a subset exactly when the new value has no partner differing by `k` among the earlier choices, so every counted subset is beautiful. Conversely, a beautiful subset never trips the guard when its elements are added in index order, so every beautiful subset is counted. The leaves therefore enumerate beautiful subsets including the empty one, and `ans = -1` removes it.

The counter is keyed by value. Python's `Counter` tolerates any key; the JavaScript version uses a fixed array of size `1010`, guarding `nums[i] + k >= 1010` (values cannot exceed 1000, so such a slot is always empty) and `nums[i] - k < 0`.

## Complexity

- **Time:** `O(2^n)` in the worst case - the DFS has one node per subset prefix, and each does `O(1)` work. Pruning only removes branches.
- **Space:** `O(n)` recursion depth plus `O(V)` for the counter, where `V` is the value range (or distinct values with a hash map).

## Edge cases

- `n = 1`: one non-empty subset, answer 1.
- `k` larger than any difference in `nums`: no pair conflicts, answer `2^n - 1`.
- Duplicates such as `[2, 2]` with `k = 2`: both can be chosen, since their difference is 0, not `k`.
- `k` exactly the gap of some pair: those pairs cannot be chosen together, but each can appear with other values.
- All values in one residue class mod `k` spaced by `k`: the answer counts independent sets along each chain.
