A circular array `balance` (length up to `10^5`, values up to `10^9` in absolute value) has at most one negative entry. In one move a person transfers exactly 1 unit to the left or right neighbor; make every balance non-negative with the fewest moves, or return `-1`. The traps are simulating unit-by-unit transfers - the answer can reach about `10^14` - and treating this as a general flow problem when the single-deficit structure makes it a nearest-donor greedy.

## The key observation

Moves conserve the total, so if `sum(balance) < 0` the goal is unreachable and the answer is `-1`. Otherwise, since only one entry is negative, the non-negative entries sum to at least `-balance[i]`, so the deficit `need = -balance[i]` is always coverable. A unit moved from a person at distance `j` costs exactly `j` moves - one unit crossing `j` adjacent edges - and passers-by end where they started, so the total cost is the sum over donors of `distance * units given`. That is minimized by draining the nearest donors first.

## Approach

The reference finds the unique negative index `i`, then spirals outward for `j = 1 .. n-1`: at each distance it takes `min(balance[i-j], need)` from the left and `min(balance[i+j], need)` from the right, charging `j` moves per unit taken.

```text
if sum(balance) < 0: return -1
i = index of the negative entry (return 0 if none)
need = -balance[i]; ans = 0
for j = 1 .. n-1:
    for p in {(i - j) mod n, (i + j) mod n}:
        take = min(balance[p], need)
        need -= take
        ans += take * j
return ans
```

The invariant is that `need` drops by exactly the amount taken at each step, and donors are examined in strictly increasing distance. Every unit's cost equals its distance, so swapping a farther donor for a nearer one with remaining balance can only lower the cost; the greedy that takes the largest available amount at the smallest distance is therefore optimal. The loop visits every person exactly once at their own distance, and `need` reaches `0` because the non-negative entries sum to at least `need`. Since all other entries are guaranteed non-negative, `min(balance[p], need)` never draws from a deficit, and once `need` hits `0` later takes are `0`.

## Complexity

- **Time:** `O(n)` - one pass over the distances.
- **Space:** `O(1)` beyond the input.

## Edge cases

- Negative total, e.g. `[-3, 2]`: impossible, return `-1`.
- No negative entry: answer `0`.
- Deficit met by one neighbor, e.g. `[-1, 1]`: one move.
- `n = 1`: a non-negative single value gives `0`; a negative one has negative total, giving `-1`.
- The answer can reach `need * (n - 1)`, about `10^14`, so accumulation needs 64-bit integers.
- Wrap-around: the two sides at distance `j` are distinct until they meet after covering everyone, and modular indexing handles it.