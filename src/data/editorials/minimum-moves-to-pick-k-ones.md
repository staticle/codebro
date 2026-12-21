Alice stands on some index `i`, picks up a one there for free, and must collect `k` ones in total. A real one at distance `d` costs `d` swaps to bring in, and a created one costs at most 2 moves - one to place it adjacent to Alice, one to swap it in - so creation is only worth it when no real one at distance at most 2 is available. `n` and `k` reach `10^5`, so the reference evaluates every standing position in `O(log n)` and takes the best.

## Approach

For a fixed center `i` (1-indexed):

- Take the one at `i` if present: `need = k - nums[i]`.
- Take ones at `i-1` and `i+1` next, one move each.
- Cover the rest with changes, two moves each, at most `maxChanges`.
- If ones are still needed, take the closest remaining ones (distance at least 2), paying their distance.

Prefix arrays make the last step fast: `cnt[p]` counts ones in `[1, p]` and `s[p]` sums their positions. For radius `r` the candidates at distance 2..r are the ones in `[i-r, i-2]` and `[i+2, i+r]`; with `c1`, `c2` of them and position sums `sum1`, `sum2`, their total distance is `(c1*i - sum1) + (sum2 - c2*i)`. The count is monotone in `r`, so binary search finds the smallest radius holding the remaining need.

```text
build prefix counts cnt and position sums s
ans = infinity
for i in 1..n:
    t = 0
    need = k - nums[i-1]
    for j in (i-1, i+1):
        if need > 0 and 1 <= j <= n and nums[j-1] == 1:
            need -= 1
            t += 1
    c = min(need, maxChanges)
    need -= c
    t += 2 * c
    if need <= 0:
        ans = min(ans, t)
        continue
    binary search the smallest r >= 2 with
        count([i-r, i-2]) + count([i+2, i+r]) >= need
    ans = min(ans, t + distance of the ones in that range to i)
return ans
```

Why correct: for a fixed center the cheapest sources are used first - adjacent ones cost 1, created ones cost 2, and farther ones cost their distance - so this order never pays more than another choice. Since all created ones are interchangeable, the remaining decision is how many nearest ones to use, which the radius search resolves. The optimal strategy stands somewhere, so minimizing over all centers finds it.

## Complexity

- **Time:** `O(n log n)` - a binary search per center over prefix-sum queries.
- **Space:** `O(n)` for the two prefix arrays.

## Edge cases

- All zeros with `maxChanges >= k`: `2k`.
- `k = 1` and a one exists: 0 - stand on it.
- `maxChanges` covers everything: no radius search runs.
- Ones adjacent to the center are the cheapest after the free pick.
- `n = 2`: the neighbor check handles both positions.
