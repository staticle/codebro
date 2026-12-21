Same task as part I - three equal values, minimize `|i - j| + |j - k| + |k - i|` - but now `n` reaches `10^5`, which rules out the cubic scan that the smaller limit allowed. The reference solution is the same linear grouping used in part I; here it is the intended algorithm.

## The key observation

For any triple ordered `i < j < k`, the distance simplifies to `2 * (k - i)`: the middle index cancels. So the objective depends only on the outer pair, and for a fixed outer pair any occurrence between them yields the same value. The minimum therefore always occurs at three consecutive occurrences of some value in that value's index list.

## Approach

1. Build a map from each value to its list of indices in ascending order.
2. For each value's list, examine every consecutive triple: the candidate distance for window starting at `h` is `2 * (list[h+2] - list[h])`.
3. Return the smallest candidate, or `-1` if no value has three occurrences.

```text
groups = map: value -> list of indices, ascending
ans = +infinity
for indices in groups.values():
    for h = 0 .. len(indices) - 3:
        ans = min(ans, 2 * (indices[h+2] - indices[h]))
return ans == +infinity ? -1 : ans
```

The invariant: for any good triple of occurrences `p < q < r` in a list, the consecutive window at `p` spans `list[p+2] - list[p] <= list[r] - list[p]`, so its distance is no larger - the global minimum is always found among consecutive windows, and the loop enumerates all of them. Each index enters exactly one list, so total work is linear.

## Complexity

- **Time:** $O(n)$ to build the groups plus $O(n)$ for the windows.
- **Space:** $O(n)$.

## Edge cases

- No value occurs three times: return `-1`.
- Many repeats of one value: all consecutive windows are scanned, not just the extremes.
- Equal values at adjacent indices: the minimum distance can be 2.
- The result is always even.
- A brute force over all triples would be `O(n^3)` and hopeless at `10^5`; the grouping identity is what makes the linear solution correct.