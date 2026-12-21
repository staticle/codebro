An undirected maze has `n` rooms and up to `5 * 10^4` corridors; its confusion score is the number of distinct cycles of length 3. Two cycles are the same when they visit the same rooms, so `1 -> 2 -> 3 -> 1` and `3 -> 1 -> 2 -> 3` are one cycle. With `n <= 1000`, the naive trap is triples of rooms (`O(n^3)`, a billion checks) or a depth-3 walk from every node that counts each cycle several times.

## The key observation

A 3-cycle is exactly a triangle: three rooms pairwise connected. For a room `i`, pick any two of its neighbors `j` and `k`; if `j` and `k` are also connected, `{i, j, k}` is a triangle. Every triangle is seen at each of its three corners, and exactly once per corner, so count the checks that pass and divide by 3.

## Approach

Build adjacency sets (corridors are undirected and unique). For each room, iterate over unordered pairs of its neighbors and test membership of one in the other's set.

```text
g = adjacency sets
ans = 0
for i from 1 to n:
    for each unordered pair (j, k) of g[i]:
        if k in g[j]:
            ans += 1
return ans / 3
```

If the check passes, `i-j` and `i-k` are edges by construction and `j-k` is an edge by the test, so the three rooms form a genuine 3-cycle. Conversely, every 3-cycle has three corners, and at corner `i` the other two rooms appear as exactly one unordered pair in `g[i]`, which passes the test - so each cycle contributes exactly 3 to the counter and nothing else contributes. Dividing by 3 therefore yields the number of distinct cycles; the problem identifies cycles by the rooms they visit, which matches counting triangles.

## Complexity

- **Time:** `O(sum over v of deg(v)^2)` - since `deg(v) <= n - 1` and `sum deg(v) = 2 * corridors`, this is at most `O(n * corridors)` (about `10^8` inner steps at the limits).
- **Space:** `O(n + corridors)` for the adjacency sets.

## Edge cases

- No triangles: the counter stays 0.
- Rooms with degree 0 or 1 contribute no pairs.
- A triangle is counted three times, so the division must be exact - `ans` is always a multiple of 3.
- Corridors are guaranteed distinct and connect different rooms, so sets have no self-loops or duplicates to worry about.
- Disconnected mazes are fine: each component is examined independently.
