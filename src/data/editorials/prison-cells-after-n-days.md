Eight prison cells form a row. Each day, an interior cell becomes occupied exactly when its two neighbors are equal - both occupied or both vacant - and the two end cells always become vacant because they lack two neighbors. Given an initial configuration and `n` up to 10^9, return the configuration after `n` days. The naive trap is simulating day by day: a billion steps is far too slow. Another trap is hardcoding the often-quoted period of 14 days; it is fragile folklore, and the state space itself gives a rigorous reason for cycling.

## The key observation

A state is just eight bits, so there are at most `2^8 = 256` configurations, and the day-to-day rule is deterministic. A deterministic sequence over a finite set must eventually repeat a state, and once a state repeats, everything after it repeats with the cycle length equal to the distance between the two occurrences. So we only need to detect the first repetition and skip whole cycles.

## Approach

Encode the eight cells as an 8-bit integer key. Keep `seen[key]`, initially -1, storing the number of days remaining when that state was first visited. While days remain:

- Build the key of the current cells.
- If the key was seen before, the sequence is periodic with length `seen[key] - n` (the earlier visit had more days left). Reduce `n` modulo that length and stop the cycle detection.
- Otherwise record `seen[key] = n`, compute the next day, and decrement `n`.

After the loop, simulate the remaining `n` days (fewer than one cycle) directly. The single-day step creates a zero array, sets `next[i] = 1` when `cells[i-1] == cells[i+1]` for `i` in 1..6, and leaves both ends zero.

```text
seen = [-1] * 256
while n > 0:
    key = bits of cells
    if seen[key] >= 0:
        n = n % (seen[key] - n)
        break
    seen[key] = n
    cells = step(cells)
    n -= 1
while n > 0:
    cells = step(cells)
    n -= 1
return cells
```

## Correctness

The transition is a function of the state alone, so if state `s` occurs with `a` days remaining and again with `b < a` days remaining, the next `a - b` days form a cycle that will repeat forever. Skipping any multiple of `a - b` days therefore leaves the final state unchanged, which is exactly what `n %= a - b` does. The remaining simulation then applies the true transition for each leftover day, so the returned configuration is the state after the original `n` days. Recording `seen` before stepping ensures the first repeated state, not the second, defines the cycle.

## Complexity

- **Time:** `O(min(n, 256))` - at most 256 steps before a repeat, then fewer than one cycle of direct simulation.
- **Space:** `O(1)` - a fixed 256-entry table and an eight-cell array.

## Edge cases

- `n = 0`: the loop never runs and the input is returned unchanged.
- A huge `n`: handled by the cycle skip.
- The ends: after one day both become 0, which the step function always enforces.
- All zeros: the state evolves into the cycle like any other; no special case.
- A state that is a fixed point: the cycle length is 1 and the modulus skip returns the same state.
