Each operation adds 1 to every cell of one `k x k` submatrix, and the goal is to make the whole grid equal with as few operations as possible. With grids up to `1000 x 1000`, enumerating placements is hopeless. The saving grace is direction: operations only increase values, so for a fixed target the number of operations anchored at each cell is forced - process cells row by row and each cell's deficit determines its anchor.

## The key observation

An operation anchored at `(a, b)` covers rows `a .. a+k-1` and columns `b .. b+k-1`. When the sweep reaches cell `(i, j)`, every operation that can still influence it is anchored at some `(a, b)` with `a <= i` and `b <= j`, and all such anchors except `(i, j)` itself were decided earlier in the sweep. So the count anchored at `(i, j)` is forced to be exactly `target - current value`.

## Approach

Track accumulated increments with a 2D difference array. Sweep row-major; at each cell compute the current value from the difference prefix. Above target: fail, because values never decrease. Below target: the only legal fix is anchoring `target - current` operations at the cell itself, which requires the `k x k` square to fit inside the grid. The reference tests two targets: the grid maximum and one more.

```text
mx = maximum element of grid

check(target):
    diff = zero array of size (m+2) x (n+2)   # 1-based cells, padded
    total = 0
    for i in 1 .. m:
        for j in 1 .. n:
            diff[i][j] += diff[i-1][j] + diff[i][j-1] - diff[i-1][j-1]
            cur = grid[i-1][j-1] + diff[i][j]
            if cur > target: return -1
            if cur < target:
                if i + k - 1 > m or j + k - 1 > n: return -1
                need = target - cur
                total += need
                diff[i][j] += need;  diff[i+k][j] -= need
                diff[i][j+k] -= need; diff[i+k][j+k] += need
    return total

for target in mx .. mx + 1:
    res = check(target)
    if res != -1: return res
return -1
```

The sweep is an exact feasibility test for any fixed target: the anchor count at each cell is forced, overshoot proves the target unreachable since operations only add, and a deficient cell in the last `k - 1` rows or columns has no legal anchor because its square would leave the grid. The target must be at least the grid maximum for the same reason. Caveat: the reference only tries `mx` and `mx + 1`, so a grid whose only feasible target is higher is reported as -1 even though a solution exists - the two-target reduction is not guaranteed when entries can be negative. Example: `[[2,-1,1],[2,-1,1]]` with `k = 2` is equalizable only at target 4 = `mx + 2`: the corner equations force `target - 2` and `target - 1` ops on the two squares, and the middle cell balances only at 4.

## Complexity

- **Time:** `O(mn)` per target, at most two targets.
- **Space:** `O(mn)` for the difference array.

## Edge cases

- `k = 1`: every cell is its own anchor; the sweep reduces to summing deficits against the target.
- Deficient cells in the bottom `k - 1` rows or right `k - 1` columns can never be anchored.
- Negative entries are allowed; the target starts at the possibly negative maximum.
- Uniform grids need 0 operations.
- Totals can reach `O(mn · range)`: use 64-bit integers in typed languages.
- The two-target range can miss feasible targets above `mx + 1`, as the example above shows.
