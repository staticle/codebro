We need to find `groups[0]`, `groups[1]`, ... as disjoint subarrays of `nums`, in that order. Both sides are at most 1000 elements, so the trap is backtracking over every possible placement of each group - exponential in the worst case. The constraint that matters is order plus disjointness: once a group matches, placing it as early as possible leaves the largest possible suffix for the remaining groups.

## The key observation

Greedy earliest matching is safe. Suppose a valid solution places `groups[i]` later than the first match at `j`. Moving it to the earliest match ends no later, so it still precedes every later group, and the rest of the solution remains valid. By induction, if any solution exists, the greedy one finds it.

## Approach

1. Keep `i` for the current group and `j` for the current position in `nums`.
2. While `i < n` and `j < m`, compare `groups[i]` with the slice `nums[j .. j + len(groups[i]) - 1]`.
3. On a match, advance `j` by the group's length and move to the next group, `i += 1`.
4. Otherwise advance `j` by one and try the same group starting later.
5. Return `i == n` - all groups placed.

```text
i = 0, j = 0
while i < n and j < m:
    g = groups[i]
    if nums[j : j + len(g)] == g:
        j += len(g)
        i += 1
    else:
        j += 1
return i == n
```

The invariant after each match is that there exists a valid solution whose first `i` groups are placed exactly where greedy placed them, with `j` just past the last placed group. The exchange argument preserves the invariant on a match; skipping a non-matching position loses nothing because no group starts there. If greedy matches all `n` groups the answer is true. If `j` runs out first, the remaining group cannot fit anywhere in the suffix, and by the invariant no solution exists either.

## Complexity

- **Time:** $O(m \cdot \sum |groups[i]|)$ worst case - each position is compared against at most one group's slice, and a comparison costs the group's length. With both bounds at 1000 this is at most about $10^6$ element comparisons.
- **Space:** $O(1)$ beyond the input and the temporary slice.

## Edge cases

- The total length of `groups` exceeds `nums`: returns false.
- An exact full match of `nums`: returns true.
- Negative values are fine - only equality is used.
- A group that never matches: `j` reaches `m`, returns false.
- `nums` shorter than the first group: the slice comparison fails and `j` runs out, false.
- Taking an early match never breaks disjointness: the next group must start after the match's end, and the earliest match leaves the most room.
