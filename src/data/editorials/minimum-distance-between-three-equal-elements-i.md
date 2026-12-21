Find three distinct indices with equal values minimizing `|i - j| + |j - k| + |k - i|`, or `-1`. With `n <= 100` even a cubic brute force would pass, but the expression itself collapses, and the reference already exploits that collapse.

## The key observation

Order the triple as `i < j < k`. Then the distance is `(j - i) + (k - j) + (k - i) = 2 * (k - i)` - the middle index cancels completely. So only the outer pair matters, and for a fixed outer pair any middle index in between gives the same distance.

## Approach

Group the indices by value, keeping each group's indices in ascending order. For every value, check consecutive triples in its list: for index `h` in the list, the candidate distance is `2 * (list[h+2] - list[h])`. Track the minimum; return `-1` if no value has at least three occurrences.

```text
groups = map: value -> list of indices, ascending
ans = +infinity
for indices in groups.values():
    for h = 0 .. len(indices) - 3:
        ans = min(ans, 2 * (indices[h+2] - indices[h]))
return ans == +infinity ? -1 : ans
```

The invariant is that the minimum over all good triples is attained at a consecutive triple within some value's list. Take any triple of occurrences `p < q < r` in a list: its distance `2 * (list[r] - list[p])` is at least the distance of the consecutive triple starting at `p`, which spans `list[p+2] - list[p] <= list[r] - list[p]` and contains an occurrence between them. So scanning consecutive windows loses nothing, and every good tuple is covered by at least one candidate.

## Complexity

- **Time:** $O(n)$ - each index is stored once and belongs to at most two scanned windows.
- **Space:** $O(n)$ for the groups.

## Edge cases

- No value appears three times: return `-1`.
- A value appears four or more times: every consecutive window is checked, not just the first and last occurrence.
- Adjacent equal values: still valid; the distance can be as small as 2.
- Distances are always even by the identity.
- `n == 1`: trivially `-1`.