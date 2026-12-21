You have two jugs of capacities `x` and `y`, an unlimited water supply, and three operations: fill a jug, empty a jug, or pour from one into the other until the receiver is full or the source is empty. Return whether the total water in both jugs can ever equal `target`. Capacities are at most 1000. The naive traps are assuming `target` must fit in one jug - the total can be as large as `x + y`, as in the third example - and trying a fixed greedy pour sequence, which can cycle without ever hitting the target.

## Approach

The reference solution searches the state space. A state is the pair `(i, j)` of water in each jug; start from `(0, 0)` and explore the graph with DFS (Python, C++) or BFS (JavaScript), marking states visited:

- Fill the first: `(x, j)`; fill the second: `(i, y)`.
- Empty the first: `(0, j)`; empty the second: `(i, 0)`.
- Pour first into second: `a = min(i, y - j)`, giving `(i - a, j + a)`.
- Pour second into first: `b = min(j, x - i)`, giving `(i + b, j - b)`.

A state succeeds when `i == target`, `j == target`, or `i + j == target`. The visited set is essential: the operations admit cycles (pouring back and forth, filling and emptying), so without it the search would not terminate. Capacities at most 1000 bound the state space to `(x+1)(y+1)` pairs, roughly a million in the worst case.

```text
vis = empty set
dfs(i, j):
    if (i, j) in vis: return false
    vis.add((i, j))
    if i == target or j == target or i + j == target: return true
    return dfs(x, j) or dfs(i, y) or dfs(0, j) or dfs(i, 0)
        or dfs(i - min(i, y - j), j + min(i, y - j))
        or dfs(i + min(j, x - i), j - min(j, x - i))
return dfs(0, 0)
```

Each transition is exactly one legal operation - pouring `min(i, y - j)` is precisely "pour until the receiver is full or the source is empty" - so every visited state is physically reachable. Conversely, every legal operation is one of these six transitions, so the search explores all reachable states. The success check covers exactly the states whose total is `target`: a true return corresponds to a real sequence of operations, and exhausting the search without success proves no such sequence exists. The visited set only prunes states already explored, so it removes no possibility.

## Complexity

- **Time:** `O(x * y)` - each state is visited once with six constant-time transitions.
- **Space:** `O(x * y)` for the visited set plus the recursion stack or queue.

## Edge cases

- `target > x + y`: no state can have total that large, so the search fails - return false.
- `target` equals a capacity: filling that jug reaches it immediately.
- `target` equals `x + y`: fill both jugs.
- `target` is 0: the start state already satisfies `i + j == target` (not in these constraints, but handled).
- Equal capacities: only multiples of that capacity are reachable.
- Pouring into a full jug: the `min` is 0, producing a self-loop that the visited set cuts off.
- Reachable totals are exactly the multiples of `gcd(x, y)` up to `x + y`; the search discovers this without needing the number theory.
