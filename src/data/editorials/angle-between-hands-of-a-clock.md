Given an hour (1-12) and minutes (0-59), return the smaller of the two angles between the clock hands. The subtlety is that the hour hand is not frozen at `hour * 30`: it advances continuously with the minutes. The naive traps are ignoring that movement - at 3:15 the hour hand is at 97.5 degrees, not 90 - and returning the raw absolute difference, which can exceed 180 degrees even though the other arc is smaller.

## Approach

Convert both hands to degrees measured clockwise from 12. The minute hand moves $360/60 = 6$ degrees per minute. The hour hand moves $360/12 = 30$ degrees per hour plus $30/60 = 0.5$ degrees per minute. Take the absolute difference and fold it into the smaller arc: the two arcs sum to 360, so the answer is `min(diff, 360 - diff)`.

```text
hour_angle = 30 * hour + 0.5 * minutes
minute_angle = 6 * minutes
diff = abs(hour_angle - minute_angle)
return min(diff, 360 - diff)
```

At `minutes` past `hour`, the minute hand has swept `6 * minutes` degrees. The hour hand started at `30 * hour` and swept an additional `0.5` degree per minute, giving `30 * hour + 0.5 * minutes`. Both formulas are exact (the 0.5 keeps them at half-integer precision), so `diff` is the clockwise arc between the hands in one direction. The other arc is `360 - diff`, and the smaller of the two is by definition the angle between the hands. Using hour 12 as-is gives 360 for the hour hand, which the final `min` folds back correctly.

## Complexity

- **Time:** $O(1)$ - two arithmetic expressions.
- **Space:** $O(1)$.

## Edge cases

- 12:00: both hands at the top, 0 degrees.
- 6:00: exactly opposite, 180 degrees.
- 9:00: raw difference 270, answer 90.
- 3:15: the hour hand offset matters, answer 7.5.
- 12:30: the hour hand is at 375 degrees, folded to 165.
