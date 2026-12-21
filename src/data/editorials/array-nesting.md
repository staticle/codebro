Given a permutation `nums` of `0..n-1`, define `s[k]` as `nums[k]`, then `nums[nums[k]]`, and so on, stopping just before a value would repeat. Return the maximum size of any `s[k]`. With `n` up to `10^5`, the naive trap is simulating each `k` from scratch: when the permutation is one long cycle, every start walks `n` steps, giving `O(n^2)`. The structure that saves the day is that `i -> nums[i]` is a bijection, so the permutation decomposes into disjoint cycles - and every `s[k]` is just one of those cycles.

## The key observation

Because `nums` is a permutation, each index has exactly one outgoing edge and exactly one incoming edge. A functional graph with in-degree and out-degree one everywhere consists only of disjoint simple cycles, with no trees hanging off them. Starting at `k` and following `nums` therefore stays inside the cycle containing `k` and eventually returns to the first value, `nums[k]`. So `|s[k]|` is exactly the length of that cycle, every `k` in the same cycle has the same answer, and each cycle only needs to be measured once.

## Approach

1. Create a `visited` array of length `n` and a best answer of `0`.
2. For each `i`, skip it if it was already marked.
3. Walk the cycle: start with `cur = nums[i]` and `len = 1`, marking `cur` visited.
4. While `nums[cur] != nums[i]`, move to `cur = nums[cur]`, increment `len`, and mark the new `cur`.
5. Update the best with `len` and continue with the next unvisited start.
6. Return the best.

```text
arrayNesting(nums):
    n = length(nums)
    visited = [false] * n
    best = 0
    for i in 0..n-1:
        if visited[i]:
            continue
        cur = nums[i]
        len = 1
        visited[cur] = true
        while nums[cur] != nums[i]:
            cur = nums[cur]
            len += 1
            visited[cur] = true
        best = max(best, len)
    return best
```

The stopping condition is exactly cycle closure: the first value of `s[i]` is `nums[i]`, and the next value after `cur` is `nums[cur]`; the first repeat must be the start because each node has a unique predecessor. Hence `len` counts the distinct elements of `s[i]`, which equals the cycle length. Marking every visited node means each cycle is measured exactly once, when its first unvisited member is reached by the outer loop, so the maximum over these measurements is the maximum over all `s[k]`. No set can be longer than its cycle, and none stops early, so the two are equal.

## Complexity

- **Time:** `O(n)` - each index is marked once and the inner walk never revisits a marked node, so total inner steps are at most `n`.
- **Space:** `O(n)` for the visited array. The reference uses it rather than overwriting `nums`, though overwriting would give `O(1)` extra space.

## Edge cases

- Identity permutation `[0,1,2]`: every cycle has length 1, so `1`.
- A single cycle of length `n`: the answer is `n`, found in one walk.
- `n = 1`: answer `1`.
- Fixed points mixed with a long cycle: the long cycle wins.
- All values are unique by the permutation guarantee; without that, the walk could enter a cycle not containing the start and the closure argument would fail.
