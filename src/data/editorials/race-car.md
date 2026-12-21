The car starts at position `0` with speed `+1`. An `'A'` adds the current speed to the position and doubles the speed; an `'R'` flips the speed to `-1` if it was positive and to `+1` if it was negative, without moving. Return the length of the shortest instruction sequence that lands exactly on `target` (`1 <= target <= 10^4`). The naive trap is BFS over `(position, speed)` pairs: positions and speeds are unbounded, so the state space must be capped by guesswork, and plain greedy - accelerate until passing the target, then reverse - is not always optimal. A DP over distances is both smaller and exact.

## Approach

Let `dp[i]` be the minimum instructions for a car at rest to cover distance `i` toward the target, with `k = bit_length(i)`, so `2^(k-1) <= i < 2^k`.

1. If `i == 2^k - 1`, exactly `k` accelerations land on `i`: `dp[i] = k`.
2. Overshoot: `k` accelerations reach `2^k - 1`, one `'R'` turns the car around, and the excess `2^k - 1 - i` is solved by its own optimal sequence: `dp[i] = dp[2^k - 1 - i] + k + 1`.
3. Undershoot and return: `k-1` accelerations reach `2^(k-1) - 1`, then `'R'`, then `j` accelerations backwards reach `2^(k-1) - 2^j`, then `'R'` again and solve the remainder: `dp[i] = min(dp[i], dp[i - 2^(k-1) + 2^j] + k + j + 1)` for `0 <= j <= k-2`.

Every `dp` argument is strictly smaller than `i`, so the table fills in increasing order.

```text
dp[0] = 0
for i in 1 .. target:
    k = bit_length(i)
    if i == 2^k - 1:
        dp[i] = k
        continue
    dp[i] = dp[2^k - 1 - i] + k + 1
    for j in 0 .. k-2:
        dp[i] = min(dp[i], dp[i - 2^(k-1) + 2^j] + k + j + 1)
return dp[target]
```

## Correctness

A run of `m` accelerations from a reversal covers `2^m - 1`, so between reversals the car's reachable positions are exactly these powers minus one. For `i` between `2^(k-1)` and `2^k - 1`, the last maneuver of an optimal plan has one of two shapes: the final run approaches `i` from the right, in which case the cheapest turnaround is `k` accelerations to `2^k - 1` and the remaining excess is an independent subproblem; or it approaches from the left, after a backward run from the previous turnaround at `2^(k-1) - 1`, retreating by `j` accelerations to `2^(k-1) - 2^j` and leaving `i - 2^(k-1) + 2^j` to be covered. Longer runs only add instructions before the same or a larger remainder, so they cannot beat these candidates. By strong induction, `dp` on every smaller remainder is already optimal, hence the minimum over the candidates is the optimal length for `i`.

## Complexity

- **Time:** `O(target log target)` - for each distance, the inner loop runs `k - 1 = O(log target)` times.
- **Space:** `O(target)` for the DP table.

## Edge cases

- `target = 1`: `1 = 2^1 - 1`, answer `1` (`"A"`).
- `target = 2^k - 1`: exactly `k` accelerations, no reversal.
- `target = 2`: overshoot to `3`, reverse, come back one: `4` instructions.
- `target = 3`: answer `2` (`"AA"`).
- `target = 6`: answer `5` (`"AAARA"` - overshoot to `7`, reverse, one acceleration back to `6`).
- Small targets where the undershoot case wins are covered by the `j` loop; the table order guarantees those values exist.
