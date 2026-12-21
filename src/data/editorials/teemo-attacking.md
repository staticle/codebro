An attack at second $t$ poisons for the inclusive interval $[t, t+duration-1]$, and a later attack resets the timer. The total poisoned time is therefore the length of the union of these intervals, not $n \cdot duration$: overlapping poison must be counted once. The array is non-decreasing and $n \le 10^4$, so an $O(n)$ sweep is expected; the naive trap is either marking every second in a boolean array (work proportional to the time span, not $n$) or summing `duration` per attack and double-counting every overlap.

## Approach

Because attacks are sorted and every interval has the same length, only the right end of the union seen so far matters - it is always `timeSeries[i-1] + duration - 1`.

- Start with `ans = duration` for the first attack.
- For each consecutive pair `(a, b)`, the new interval `[b, b + duration - 1]` contributes its full length when it starts after the old end (`b - a >= duration`), and otherwise contributes only the uncovered tail `b - a`.
- Both cases are `min(duration, b - a)`.

```text
ans = duration
for i = 1 to len(timeSeries) - 1:
    ans += min(duration, timeSeries[i] - timeSeries[i - 1])
return ans
```

By induction on the number of attacks processed, `ans` is the union length and the union's right end is the last attack plus `duration - 1`. The base is one interval of length `duration`. For the step, the previous right end is `a + duration - 1`; if `b > a + duration - 1` the intervals are disjoint and the whole new interval is added, otherwise the overlap is exactly `a + duration - b` seconds and the new part is `b - a`. Both equal `min(duration, b - a)`, so every second is counted exactly once. Since the union of all intervals is the total poisoned time, the final sum is the answer.

## Complexity

- **Time:** $O(n)$ - one pass over `timeSeries` with constant work per pair.
- **Space:** $O(1)$ - a single accumulator.

## Edge cases

- One attack: the loop never runs and the answer is `duration`.
- `duration = 0`: every contribution is `min(0, gap) = 0`.
- Two attacks at the same second: the gap is `0` and the second adds nothing.
- Attacks far apart: each gap exceeds `duration`, so each attack adds its full duration.
- An attack at second `0`: no special handling, since intervals are compared by endpoints only.
