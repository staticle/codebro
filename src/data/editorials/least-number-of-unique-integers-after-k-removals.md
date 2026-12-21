The task is to remove exactly `k` elements from `arr` and leave as few distinct integers as possible. With up to 10^5 elements and values up to 10^9, the values themselves do not matter - only how often each one occurs. The naive trap is to think per element, for example removing the most frequent value first: that spends a large part of the budget without eliminating a single distinct value. A budget DP over the distinct values is the second trap; it is unnecessary because the only thing that distinguishes one value from another is the cost of eliminating it.

## The key observation

A distinct value disappears only when its last occurrence is removed. Eliminating a value that occurs `c` times costs exactly `c` removals and lowers the answer by one. So the problem becomes: with budget `k`, buy as many eliminations as possible, where the `i`-th elimination costs `counts[i]`. Buying the cheapest ones first maximizes how many you can afford.

## Approach

- Count each value's occurrences with a hash map.
- Put the counts in a list and sort it ascending.
- Walk the sorted counts, subtracting each from `k`.
- If `k` becomes negative at count `i`, the budget cannot cover that whole group; `i` groups were fully eliminated, so return `len(counts) - i`.
- If the walk finishes, every group was eliminated: return `0`.

```text
cnt = frequency map of arr
counts = sorted(cnt.values())
for i, c in enumerate(counts):
    k -= c
    if k < 0:
        return len(counts) - i
return 0
```

The invariant of the walk is that after processing the first `i + 1` counts, either the budget still covers their total, in which case those groups are gone, or it does not, in which case the answer is `len(counts) - i`. Partial removals never help: removing some but not all occurrences of a value leaves it present and wastes budget, so an optimal strategy removes whole groups. Any solution that eliminates `r` groups pays at least the sum of the `r` smallest counts; the greedy walk eliminates exactly the longest prefix whose sum fits in `k`, which is the maximum possible `r`. An exchange argument gives the same result: if a solution eliminates an expensive group while leaving a cheaper one, swapping them keeps the number of eliminations and does not increase the cost.

## Complexity

- **Time:** `O(n + u log u)` - counting is linear in `n`, sorting the `u` distinct counts dominates.
- **Space:** `O(u)` for the frequency map and the counts list.

## Edge cases

- `k = 0`: nothing is removed, every distinct value stays.
- `k = arr.length`: everything is removed, answer `0`.
- Leftover budget after all groups are affordable: extra removals only shrink remaining groups, never add distinct values, so `0` is still right.
- All elements distinct: each removal eliminates one value, answer `n - k`.
- A single repeated value: answer `1` unless `k` removes all of it.
