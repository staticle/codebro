For each kid, decide whether giving them all the extra candies would leave them with the greatest number of candies (ties allowed). Return one boolean per kid.

The naive trap is to simulate each kid's windfall and rescan the whole array for the new maximum - $O(n^2)$ - or to compare against the current maximum without adding the extras, which gets ties and near-misses wrong. The observation that makes it linear is that the extras are a hypothetical you only ever give to one kid at a time: everyone else's count is fixed, so the bar to clear is a single precomputed maximum.

## Approach

1. Find `mx`, the greatest candy count in the array.
2. For each kid, check `candies[i] + extraCandies >= mx` and return the booleans in order.

```text
mx = max(candies)
return [candy + extraCandies >= mx for candy in candies]
```

When kid $i$ receives every extra candy, their count becomes $c_i + e$; every other kid $j$ keeps $c_j \le mx$. So kid $i$ is tied for or holds the greatest count exactly when $c_i + e \ge mx$. The comparison is `>=` rather than `>` because several kids may end up tied at the top - the problem explicitly allows that. If kid $i$ is not the one receiving the extras, their outcome is irrelevant for this query, so no cross-kid interaction needs modeling: evaluating each kid independently against `mx` is exactly what the problem asks. The precomputed maximum is correct for every query because the base array never changes.

## Complexity

- **Time:** $O(n)$ - one pass to find the maximum, one pass to build the answer.
- **Space:** $O(n)$ for the boolean output, $O(1)$ auxiliary.

## Edge cases

- Exact tie, `candy + extraCandies == mx`: true, because the problem treats "greatest" as allowing shared first place.
- All kids equal, `[2,2,2]` with any extras: all true.
- Huge `extraCandies`: everyone reaches the bar, all true.
- Tiny `extraCandies` with one dominant kid, `[4,2,1,1,2]` and 1: only the first is true.
- Two kids already at the maximum, `[12,1,12]` with 10: both 12s are true and the middle kid stays false.
- `n == 2`: both comparisons are still valid - the maximum includes the kid being evaluated, but adding a non-negative amount never makes `c_i + e` smaller than `c_i`, so comparing against `mx` remains exactly right.
