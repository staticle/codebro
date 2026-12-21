Cars start at distinct miles on a line toward `target` and cannot pass each other: a faster car catching a slower one must slow down and travel with it. Count the resulting fleets. The naive trap is simulating positions in small time steps or with pairwise meeting events - fragile with floating point and unnecessary. Sorting the cars by position turns the problem into one linear scan.

## The key observation

A car behind another can never get ahead of it. So process cars from the one closest to the target backwards: each car either arrives later than the fleet in front of it (forming a new fleet) or catches that fleet before the target (joining it). Once it joins, its effective arrival time becomes the fleet's - the maximum of the times, since the fleet moves at the slowest member's speed.

## Approach

- Sort car indices by `position` ascending.
- Keep `ans` = fleet count and `pre` = arrival time of the leading fleet, both 0.
- Walk the sorted indices in reverse, closest to the target first.
- For car `i`, compute its solo arrival time `t = (target - position[i]) / speed[i]`.
- If `t > pre`, this car cannot catch the fleet ahead: increment `ans` and set `pre = t`.
- Otherwise `t <= pre`: it merges into that fleet, so leave `pre` unchanged.
- Return `ans`.

```text
order = indices sorted by position ascending
ans = 0
pre = 0
for i in reverse(order):
    t = (target - position[i]) / speed[i]
    if t > pre:
        ans += 1
        pre = t
return ans
```

The invariant: after processing a suffix of the sorted order, `ans` is the number of fleets formed by those cars and `pre` is the arrival time of the frontmost fleet. A car with `t > pre` is slower than everything ahead and cannot be caught by that fleet, so it starts a new one. A car with `t <= pre` would reach the target no later than the fleet ahead, but cannot pass it, so it is absorbed; the fleet's arrival time stays `pre` because the front car is the slowest constraint. The comparison is strict: equal times mean the cars meet exactly at the target, which counts as one fleet.

## Complexity

- **Time:** `O(n log n)` for the sort, then `O(n)` for the scan.
- **Space:** `O(n)` for the sorted index order.

## Edge cases

- One car: `pre = 0` initially, so `t > 0` and the answer is 1.
- All cars the same speed: arrival times decrease with position, so each car behind has a larger `t` and forms its own fleet.
- A fast car behind a slow one: merges, because its solo time is smaller.
- Two cars arriving at the same time: the later one merges (`>` is strict).
- Exact comparison can be done by cross-multiplying times; the reference divides as doubles, which is standard for these bounds.
