Pistons move inside `[0, height]`, one unit per second, reversing at the ends; the area under them is the sum of their positions. Given `height <= 10^6` and up to `10^5` pistons, simulating second by second costs up to `10^11` updates - the naive trap. The total area is piecewise linear in time, changing slope only when a piston bounces, so only those events matter.

## The key observation

Each piston's position is a triangle wave with period `2 * height`. The total area `A(t) = sum(positions)` is piecewise linear, with slope equal to (pistons moving up) minus (pistons moving down). The slope changes only at bounce times. Between consecutive events `A` is linear, so its maximum over `[0, 2 * height]` is attained at `t = 0` or at an event. Since every piston's state repeats after `2 * height`, one period contains every value the area ever takes.

## Approach

Start with `res = sum(positions)`, slope `diff = 0`, and an event map `delta[time]` holding slope changes.

- For a piston at `p` moving `U`: it hits the top at `height - p`, so the slope loses 2 (up becomes down), and the bottom at `2 * height - p`, where it gains 2. Add 1 to `diff`.
- For a piston at `p` moving `D`: it hits 0 at `p` (slope gains 2) and the top at `height + p` (loses 2). Subtract 1 from `diff`.

Then sweep the sorted event times: at each time `cur`, advance `res += (cur - pre) * diff`, apply `diff += delta[cur]`, and update the answer with `res`.

```text
delta = {}; diff = 0; res = sum(positions)
for (p, dir) in zip(positions, directions):
    if dir == 'U':
        diff += 1; delta[height - p] -= 2; delta[2*height - p] += 2
    else:
        diff -= 1; delta[p] += 2; delta[height + p] -= 2
ans = res; pre = 0
for cur in sorted(delta):
    res += (cur - pre) * diff
    pre = cur
    diff += delta[cur]
    ans = max(ans, res)
return ans
```

Between events the slope is constant, so the area is linear and its maximum on the interval is at an endpoint; the sweep evaluates the area at `t = 0` and at every event. The slope is exactly the net direction count, and the deltas reproduce each triangle wave, including an immediate flip when a piston starts on an end. Periodicity guarantees no later time does better than one period's sweep.

## Complexity

- **Time:** `O(n log n)` - sorting at most `2n` event times.
- **Space:** `O(n)` for the event map.

## Edge cases

- A piston starting at `0` facing `D`, or at `height` facing `U`: its event at time `0` flips the slope immediately.
- `height = 1`: every piston bounces after a single step.
- All pistons moving the same direction: the slope is constant until the first bounce.
- Several pistons bouncing at the same time: deltas accumulate before the next interval.
- One piston: the maximum area is the highest position it reaches, `height`.
- The total can reach `10^5 * 10^6 = 10^11`, so accumulate in 64-bit integers.
