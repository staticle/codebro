A train arrives at `arrivalTime` hours and is delayed by `delayedTime` hours. Both are positive, `arrivalTime < 24` and `delayedTime <= 24`, and the answer is the arrival hour on a 24-hour clock. The trap is off-by-one clock handling: mapping a sum of exactly 24 to 24 instead of 0, using `>` instead of `>=`, or drifting into 12-hour assumptions. The clean statement is that hours are integers modulo 24, so the answer is one modulo operation.

## Approach

Add the delay to the arrival hour and reduce modulo 24. Since the two inputs are at most 23 and 24, the sum is at most 47 - less than two full days - so a single reduction is always enough.

```text
return (arrivalTime + delayedTime) % 24
```

On a 24-hour clock, hour `h` and hour `h + 24` denote the same time, so the result must be the unique value in `[0, 24)` congruent to `arrivalTime + delayedTime`. The sum lies in `[2, 47]`: when it is below 24 the modulo is the sum itself, and otherwise it is the sum minus 24, which is in `[0, 23]` because the sum is below 48. That is exactly the clock reading after wrapping past midnight. An `if (sum >= 24) sum -= 24` expresses the same idea, but only because the sum cannot reach 48; the modulo stays correct if the bounds ever grow.

## Complexity

- **Time:** `O(1)`.
- **Space:** `O(1)`.

## Edge cases

- `13 + 11 = 24`: returns `0` (midnight), not `24`.
- `23 + 24 = 47`: returns `23`, since a 24-hour delay is a full day.
- `15 + 5 = 20`: no wrap.
- `1 + 1 = 2`: the smallest sum.
- `23 + 1 = 24`: returns `0`, one hour past 23:00.
- A delay of exactly 24 leaves the arrival hour unchanged.
