Every car must be assigned to exactly one traffic light. With `r = arrivalTime[j] % period`, a car waits `0` if `r < lights[i]` and `period - r` otherwise; the penalty is the maximum wait over all cars, and assignments are independent because a light has unlimited capacity. The trap is to binary search the penalty and solve a matching, or to test every light for every car in `O(lights * cars)` - one light actually decides everything.

## The key observation

Let `mx = max(lights)`. For a car with residue `r < mx`, assigning it to the longest green light gives wait `0`, which is the best possible. For `r >= mx`, every light satisfies `lights[i] <= mx <= r`, so every light is red at that moment and the wait is exactly `period - r` no matter where the car goes. Each car therefore has a fixed individual minimum, and assigning every car to the `mx` light attains all of them simultaneously. The answer is simply the largest of these per-car minima.

## Approach

- Compute `mx = max(lights)`.
- Scan `arrivalTime` with `ans = 0`.
- For each arrival `x`, take `r = x % period`. If `r >= mx`, update `ans = max(ans, period - r)`; otherwise the car can wait zero and contributes nothing.
- Return `ans`.

```text
mx = max(lights)
ans = 0
for x in arrivalTime:
    r = x % period
    if r >= mx:
        ans = max(ans, period - r)
return ans
```

For any assignment, a car with residue `r` waits at least `0` when `r < mx` and at least `period - r` when `r >= mx`, because no light is green past `mx <= r`. So the penalty of every assignment is at least the maximum of these minima. The assignment that sends every car to the light with `mx` green seconds reaches each minimum at once, so its penalty equals that maximum - the lower bound is tight and the computed value is optimal.

## Complexity

- **Time:** `O(lights.length + arrivalTime.length)` - one pass to find the maximum green and one pass over the arrivals.
- **Space:** `O(1)` beyond the input.

## Edge cases

- A single light: `mx = lights[0]`; cars with `r >= mx` wait `period - r`, all others wait `0`.
- All residues below `mx`: every car can be served without waiting, answer `0`.
- `r = 0` (arrival is a multiple of `period`): every light is at the start of green, wait `0`.
- `r = mx`: the longest light just turned red, so the wait is `period - mx`.
- Large values: only `period - r` is produced, which is below `period <= 10^9`, so no overflow.
- Cars never block each other, so no ordering or capacity argument is needed.
