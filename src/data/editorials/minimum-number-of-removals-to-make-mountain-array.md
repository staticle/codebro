We may delete elements from `nums` and want the fewest deletions so that what remains is a mountain: at least three elements, strictly increasing up to one peak and strictly decreasing after it. Equivalently, keep the longest subsequence of that shape. The naive traps are trying every subsequence, computing only a longest increasing subsequence (a purely increasing array is not a mountain - it needs a strict descent), or forgetting strictness so that equal neighbors sneak into a slope.

## The key observation

A mountain is determined by its peak index $i$: it is an increasing subsequence ending at $i$ followed by a decreasing subsequence starting at $i$, sharing only $i$. So for each $i$ we want the longest increasing subsequence ending there plus the longest decreasing subsequence starting there, minus one.

## Approach

1. Compute `left[i]`, the length of the longest strictly increasing subsequence ending at $i$: initialize to 1 and for each $i$, try every $j < i$ with `nums[j] < nums[i]`, taking `max(left[i], left[j] + 1)`.
2. Compute `right[i]`, the length of the longest strictly decreasing subsequence starting at $i$: initialize to 1 and for each $i$ from right to left, try every $j > i$ with `nums[j] < nums[i]`, taking `max(right[i], right[j] + 1)`.
3. Take the best `left[i] + right[i] - 1` over indices with `left[i] > 1` and `right[i] > 1` - those have at least one element on each side.
4. Return `n - best`.

```text
left = [1]*n
for i in 1..n-1:
    for j in 0..i-1:
        if nums[j] < nums[i]: left[i] = max(left[i], left[j]+1)
right = [1]*n
for i in n-2..0:
    for j in i+1..n-1:
        if nums[j] < nums[i]: right[i] = max(right[i], right[j]+1)
best = max(left[i] + right[i] - 1 for i where left[i] > 1 and right[i] > 1)
return n - best
```

`left` follows the standard LIS recurrence: any increasing subsequence ending at $i$ either is just $i$ or extends one ending at some smaller-valued $j < i$, so taking the best extension is exact. `right` is the same argument in the reversed direction. For a fixed peak $i$, an increasing subsequence ending at $i$ and a decreasing one starting at $i$ can be concatenated because they only share $i$ - the first uses indices $\le i$, the second $\ge i$ - giving length `left[i] + right[i] - 1`. Conversely every mountain subsequence has some peak and is bounded by that value, so the maximum over valid peaks is the longest mountain. Requiring both sides to exceed 1 excludes peaks at the ends, enforcing length at least three and a real ascent and descent. Deleting everything else is optimal because keeping the longest mountain leaves the fewest removals.

## Complexity

- **Time:** $O(n^2)$ - the two double loops; $n \le 1000$ makes this comfortable (an $O(n \log n)$ LIS variant exists but is not what the reference does).
- **Space:** $O(n)$ for the two arrays.

## Edge cases

- Already a mountain: `best = n`, answer 0.
- Equal neighbors: strict `<` rejects them, so a plateau is never part of a slope.
- The peak cannot be the first or last element: filtered by the `> 1` conditions.
- Duplicates elsewhere: they are simply never both kept in the same slope.
- $n = 3$: the only possible mountain keeps all three when `nums[1]` is the strict peak.
- Large values ($10^9$): only comparisons, no arithmetic.
