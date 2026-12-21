Nodes carry values `nums` in sorted order, and two nodes are adjacent when their values differ by at most `maxDiff`. Answer up to `10^5` connectivity queries. The naive traps are materializing the graph - there can be `O(n^2)` edges - or running a BFS per query; both blow up.

## The key observation

With `nums` sorted, look at consecutive gaps. If `nums[i] - nums[i-1] <= maxDiff`, nodes `i-1` and `i` are directly connected. If the gap is larger, no node at index `<= i-1` can connect to any node at index `>= i`: every value on the left is at most `nums[i-1]`, every value on the right is at least `nums[i]`, so every cross pair differs by at least that gap. Therefore the connected components are exactly the maximal blocks of indices between large gaps, and one linear scan labels them.

## Approach

Scan left to right with a component counter. Index 0 is in component 0; increment the counter whenever the gap to the previous element exceeds `maxDiff`, and assign the current counter to the current index. Two nodes are connected iff they carry the same label.

```text
comp = [0] * n
cnt = 0
for i in 1..n-1:
    if nums[i] - nums[i-1] > maxDiff:
        cnt += 1
    comp[i] = cnt
return [comp[u] == comp[v] for (u, v) in queries]
```

Invariant: after processing index `i`, indices share a label exactly when every adjacent gap between them is at most `maxDiff`. Within a block, the chain of adjacent edges connects every pair, so a path exists. Across a block boundary the gap exceeds `maxDiff`, and by sortedness every cross pair differs by at least that gap, so no edge crosses it and no path exists. Hence the label comparison is exactly the answer.

## Complexity

- **Time:** `O(n + q)` - one scan plus one comparison per query.
- **Space:** `O(n)` for the component labels.

## Edge cases

- `u == v`: same label, always `true`; the empty path exists.
- `maxDiff = 0`: only nodes with equal values are connected, and duplicates are adjacent after sorting.
- A gap exactly equal to `maxDiff`: still connected; the split condition is strict `>`.
- `n = 1`: a single component.
- Queries may repeat or be given in either order; labels are symmetric.
