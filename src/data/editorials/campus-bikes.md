There are `n` workers and `m` bikes (`n <= m`) on a plane. Repeatedly, among all still-available worker-bike pairs, assign the one with the smallest Manhattan distance; break distance ties by smaller worker index, then smaller bike index. Return each worker's bike. The naive trap is letting each worker independently grab its nearest free bike: that is not the same process, because a globally closer pair must be assigned first even if it is not nearest for either participant - the second example shows a tie between two workers for one bike resolved by worker index. With up to 1000 of each, re-scanning all pairs after every assignment would be $O(n^2 m^2)$; sorting the pairs once avoids that.

## Approach

1. Enumerate every worker-bike pair, computing `dist = |wx - bx| + |wy - by|` and storing the triple `(dist, worker, bike)`.
2. Sort the triples in ascending lexicographic order. Tuple order is exactly the required priority: distance first, then worker index, then bike index.
3. Scan the sorted list. When both the worker and the bike are still free, assign them, mark both as taken, and record the bike for that worker.
4. Return the assignments.

```text
pairs = []
for i in 0 .. n-1:
    for j in 0 .. m-1:
        pairs.append((manhattan(workers[i], bikes[j]), i, j))
sort pairs ascending
takenWorker = [false] * n
takenBike = [false] * m
ans = [0] * n
for (d, i, j) in pairs:
    if not takenWorker[i] and not takenBike[j]:
        takenWorker[i] = takenBike[j] = true
        ans[i] = j
return ans
```

The greedy is correct by construction: the problem's process is "repeatedly take the minimum available pair", and scanning pairs in sorted priority order visits exactly those pairs in exactly that order. Skipping a pair whose worker or bike is already taken is equivalent to it not being available. The first untaken pair encountered at each step is therefore precisely the pair the definition would choose, so the assignments match the defined process step for step. Every worker gets a bike because `n <= m`: while some worker is unassigned, the number of taken bikes equals the number of assigned workers, so a free bike exists and their pair appears somewhere in the list.

## Complexity

- **Time:** `O(nm log(nm))` - building and sorting `nm` triples; the assignment scan is linear.
- **Space:** `O(nm)` - the pair list, plus `O(n + m)` for the taken flags and answer.

## Edge cases

- `n == m`: every bike is used exactly once.
- `n < m`: some bikes stay unassigned - the flags handle that naturally.
- `n == 1`: the single worker gets its globally closest bike.
- Equal distances: the lexicographic tuple order applies the worker-then-bike tie-break.
- A worker whose closest bike was taken earlier falls back to its next pair in sorted order, which is exactly the intended repeated process.
- Workers and bikes aligned on the same row or column: Manhattan distance handles axis-aligned separation without special cases.
