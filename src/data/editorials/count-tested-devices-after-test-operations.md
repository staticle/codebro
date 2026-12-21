Devices have battery percentages and are tested in index order: if a device's current battery is above 0, it counts as tested and every later device is decremented by 1, floored at 0. Return how many devices get tested. With `n <= 100` the literal `O(n^2)` simulation passes, but the operation hides a one-pass solution; the trap is assuming a device is tested whenever its original percentage is positive, which ignores the decrements from earlier tests.

## The key observation

After `t` devices have been tested, device `i`'s battery is `max(0, batteryPercentages[i] - t)`: each test decrements it by one, and the floor at zero composes cleanly, since `max(0, max(0, x) - 1) = max(0, x - 1)`. So device `i` is tested iff `max(0, x - t) > 0`, which for nonnegative `x` is simply `x > t`. One pass maintaining `tested` is enough.

## Approach

```text
tested = 0
for x in batteryPercentages:
    if x > tested:
        tested += 1
return tested
```

By induction on the index, `tested` before processing position `i` equals the number of earlier tested devices, and the effective battery is `max(0, x - tested)` by the identity above. The test happens exactly when that value is positive, i.e. exactly when `x > tested` for nonnegative `x`. Incrementing then restores the invariant for the next device, and the final value is the total number of tested devices. The array is never modified, so no suffix decrements are needed.

## Complexity

- **Time:** `O(n)` - one comparison per device.
- **Space:** `O(1)`.

## Edge cases

- All zeros: nothing is tested, answer 0.
- Strictly increasing values: every device is tested.
- Clamping: `[0, 5]` gives 1 - the zero is skipped and no test has happened yet, so 5 is untouched.
- Values below the running count: `[100, 0]` gives 1 - after one test the second device is already 0.
- Single device: 1 if positive, otherwise 0.
- Using `>=` instead of `>` would wrongly test a device whose battery is exactly exhausted by earlier tests.
- Very large percentages: only the comparison against `tested` matters, never the exact battery.
