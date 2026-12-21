A robot moves right and down through an $m \times n$ grid ($m, n \le 500$) from `(0, 0)` to `(m-1, n-1)`, counting paths modulo $10^9 + 7$. Entering a mirror cell is impossible: attempting to move right into a mirror turns the robot down into the cell below the mirror, and attempting to move down into a mirror turns it right into the cell to the mirror's right. Reflections chain - a reflected robot can land on another mirror and reflect again - and a reflection that would leave the grid kills the path. The naive traps are the plain unique-paths DP, which ignores mirrors entirely, and simulating each robot step with an inner reflection loop, which is fiddly with chains and boundary loss.

## The key observation

A mirror never changes where a path goes, only its direction: a path arriving at a mirror moving right leaves moving down, and one arriving moving down leaves moving right. Since a rightward reflection always lands directly below the mirror and a downward reflection always lands directly to its right, one row-major sweep carrying two directional counts per cell resolves arbitrarily long reflection chains implicitly - each reflection is just a feed into the neighbouring cell's state.

## Approach

Keep `f[i][j] = [right, down]`: the number of valid partial paths that leave cell `(i, j)` moving right, and moving down. Let `r = f[i][j-1][0]` (paths arriving from the left) and `d = f[i-1][j][1]` (paths arriving from above), seeding `d = 1` at the start. At a non-mirror cell both components are `(r + d) % MOD`, since either continuation is available. At a mirror the components swap: `f[i][j] = [d, r]`, so horizontal arrivals leave downward and vertical arrivals leave rightward - the mandatory reflection, with no option to continue straight or stop. A reflection out of the grid simply has no cell to feed into and is dropped. The destination is guaranteed to be `0`, so its two components agree and `f[m-1][n-1][0]` is the answer.

```text
f = m x n table of [0, 0]
for i in 0..m-1:
    for j in 0..n-1:
        r = f[i][j-1][0] if j > 0 else 0
        d = f[i-1][j][1] if i > 0 else 0
        if i == 0 and j == 0:
            d = 1
        if grid[i][j] == 1:
            f[i][j] = [d, r]        # swap directions: reflection
        else:
            s = (r + d) % MOD
            f[i][j] = [s, s]
return f[m-1][n-1][0]
```

The invariant is that when the sweep processes `(i, j)`, `f[i][j]` counts every valid partial path that has reached `(i, j)` together with the direction it will leave in, where every reflection resolved so far is already encoded by the swaps and every path whose reflection left the grid has vanished. Each surviving path corresponds to exactly one chain of state transitions and is counted once; the modulus is applied at each merge.

## Complexity

- **Time:** `O(mn)` - one pass with constant work per cell.
- **Space:** `O(mn)` for the table.

## Edge cases

- No mirrors: reduces to ordinary unique paths, $\binom{m+n-2}{m-1}$ modulo the prime.
- Mirror in the last row or column: the reflection that would exit is dropped, invalidating those paths.
- Long chains: `[[0,1,1],[1,1,0]]` yields `1`, resolved by the sweep without explicit simulation.
- Start and destination are guaranteed `0`, so there is no ambiguity about stopping on a mirror.
- A `2 x 2` all-zero grid has `2` paths.
- Path counts grow combinatorially, so the modulus matters from the first merge onward.
