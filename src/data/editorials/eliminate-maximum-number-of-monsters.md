Each monster `i` starts `dist[i]` away and closes at `speed[i]` per minute; the weapon starts charged and needs one minute per shot, so kills happen at minutes `0, 1, 2, ...`. A monster that reaches the city at the exact moment the weapon is charged still ends the game. With `n` up to `10^5`, the naive trap is a minute-by-minute simulation with a priority queue - workable, but unnecessary and easy to get the tie-breaking wrong; the whole game is decided by arrival deadlines.

## The key observation

Monster `i` can be killed at integer minute `t` iff `t < dist[i] / speed[i]`, i.e. `t <= ceil(dist[i]/speed[i]) - 1`. For positive integers that deadline is exactly `(dist[i] - 1) / speed[i]` with integer division. Each monster is a unit-time job with a deadline, and the kills occupy distinct minutes starting at 0. Scheduling all of them is possible iff, after sorting deadlines, `deadline[i] >= i` for every `i` - and the earliest-deadline-first order is optimal by the standard exchange argument.

## Approach

Compute each deadline, sort them, and shoot in that order: at minute `i` the monster with the `i`-th smallest deadline must still be alive, which fails exactly when `deadline[i] < i`.

```text
times = sorted((dist[i] - 1) / speed[i] for i in 0..n-1)
for i in 0..n-1:
    if times[i] < i:
        return i
return n
```

Returning `i` on the first failure is the number of successful kills: at minute `i` the `i`-th monster's last legal minute has passed, so it has already reached the city and the game ends before the shot. If no deadline is missed, all `n` monsters are killed in order.

The exchange argument: if two monsters are shot out of deadline order, swapping them keeps both alive at their new times, so some optimal schedule is deadline-ordered; the sorted scan is therefore optimal. The deadline formula uses positivity of `dist` and `speed`: `ceil(d/s) - 1` equals floor of `(d-1)/s`.

## Complexity

- **Time:** `O(n log n)` for the sort, `O(n)` for the scan.
- **Space:** `O(n)` for the deadline array.

## Edge cases

- One monster: always killed at minute 0, since `dist >= 1` gives a deadline of at least 0.
- Ties (many monsters with `dist = speed`): only the first gets minute 0; the next fails immediately.
- `dist[i]` much larger than `speed[i]`: late deadline, easy kill.
- All monsters killable: returns `n`, not `n - 1`.
- Large `dist` and `speed` values: the deadline is at most `10^5 - 1`, so no overflow.
