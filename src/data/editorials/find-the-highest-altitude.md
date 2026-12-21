A biker starts at altitude 0, and `gain[i]` is the net altitude change between consecutive points of the trip. Return the highest altitude reached, over the start and all points. The array is small ($n \le 100$), but the naive traps are still real: returning the final altitude, returning the maximum single gain, or forgetting the starting altitude - if every gain is negative, the highest point is the start at 0.

## The key observation

Altitudes are prefix sums of `gain`, and the answer is the maximum over the empty prefix (the start, 0) and all non-empty prefixes. So one running total and one running maximum suffice; no array of altitudes is needed.

## Approach

- Initialize `h = 0` (current altitude) and `ans = 0` (highest seen, including the start).
- For each gain `g`, add it to `h`.
- Update `ans = max(ans, h)`.
- Return `ans`.

```text
ans = 0
h = 0
for g in gain:
    h += g
    ans = max(ans, h)
return ans
```

After processing the first $i$ gains, `h` equals the altitude at point $i$, the prefix sum, and `ans` equals the maximum altitude among points $0$ through $i$. This is true initially because the start is altitude 0. Adding `gain[i]` moves to the next point, and taking the maximum with `ans` extends the invariant to $i+1$. At the end, `ans` is the maximum over every point of the trip, which is exactly the highest altitude.

## Complexity

- **Time:** $O(n)$ - a single pass over the gains.
- **Space:** $O(1)$ - two integers.

## Edge cases

- All gains negative: the answer is 0, the starting altitude.
- All gains positive: the answer is the total sum, the final altitude.
- Zeros in the array: no change in altitude, the maximum is unaffected.
- A single gain: the answer is `max(0, gain[0])`.
- The peak may occur in the middle, not at the end.
