Moves `N/S/E/W` are performed in order, and up to `k` characters may be changed to any direction; return the maximum Manhattan distance from the origin at any time. With `n` up to `10^5`, simulating every possible set of changes is hopeless. The naive greedy - change the next move toward wherever you currently are - is also wrong: a detour can pay off later, and the best direction depends on the whole prefix, not the current position.

## The key observation

Manhattan distance is the maximum of four signed projections: `|x| + |y| = max(sx*x + sy*y)` over `sx, sy in {+1, -1}`. For a fixed pair of signs, every move contributes either `+1` (it is one of the two directions matching the signs) or `-1` (the opposite pair). A change turns any `-1` into `+1`, a gain of two, so for each prefix the best projection uses `min(k, number of non-matching moves)` changes.

## Approach

Run the same scan four times, once per sign pair `(S,E)`, `(S,W)`, `(N,E)`, `(N,W)`:

- `mx` is the signed projection of the prefix, `used` the changes spent, `ans` the best `mx` seen.
- A move matching either target direction: `mx += 1`.
- Otherwise, if `used < k`: `used += 1`, `mx += 1` (flip it to a target direction).
- Otherwise: `mx -= 1`.
- Track the maximum of `mx` over all prefixes and all four scans.

```text
ans = 0
for (a, b) in [(S,E), (S,W), (N,E), (N,W)]:
    mx = 0; used = 0
    for c in s:
        if c == a or c == b:
            mx += 1
        else if used < k:
            used += 1
            mx += 1
        else:
            mx -= 1
        ans = max(ans, mx)
return ans
```

For a fixed sign pair, the projection of the position after a prefix is `T - U + 2C`, where `T` counts matching moves, `U` non-matching moves, and `C` the non-matching moves changed (`C <= min(k, U)`). The scan maintains exactly the maximum of this expression: it spends a change on every non-matching move until `k` is exhausted, and `T - U + 2 * min(k, U) >= T - U + 2C` for any feasible `C`. At every prefix the true Manhattan distance equals the maximum over the four sign pairs, and each scan records its best projection, so the overall maximum is the answer.

## Complexity

- **Time:** `O(4n) = O(n)` - four linear scans.
- **Space:** `O(1)` - a few counters.

## Edge cases

- `k = 0`: the answer is the largest `|x| + |y|` over prefixes, not the final distance.
- `k >= n`: all moves can point one way, the answer is `n`.
- A prefix returning to the origin: distance `0`, but earlier prefixes may have been larger.
- A single move with `k = 0`: the answer is `1`.
- Changes are optional ("at most"), which the `used < k` guard respects.
