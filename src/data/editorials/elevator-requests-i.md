The elevator starts at floor 0, serves the requests in the given order, moves one floor per second, and spends no time serving. With `n, m <= 100` even a step-by-step simulation passes, but the structure makes it a one-liner: the request order fixes the elevator's path completely, so the total time is the length of that path, a sum of absolute differences between consecutive stops.

## Approach

The reference solution sums the distance from floor 0 to the first request and the absolute difference between each pair of consecutive requests (Python uses `pairwise`, TypeScript a plain loop).

```text
ans = abs(requests[0] - 0)
for i in 1..m-1:
    ans += abs(requests[i] - requests[i-1])
return ans
```

Movement is additive and the order is fixed - the elevator never reorders requests, waits, or skips - so the trip decomposes into independent legs between consecutive stops, and each leg costs exactly the absolute floor difference. This is unlike typical elevator-planning problems, where the visit order is a choice to optimize; here it is given, and the only work is measuring the fixed route. The floor count `n` never enters the computation: every request is guaranteed to be a valid floor, and time depends only on the differences.

## Complexity

- **Time:** `O(m)` - one pass over the requests.
- **Space:** `O(1)` beyond the input.

## Edge cases

- Repeated consecutive requests: the leg costs 0 seconds and the total is unchanged.
- First request at floor 0: the initial leg from the start is 0.
- Requests bouncing across the whole building: each reversal is counted as its own leg.
- A single request: the answer is just `|requests[0]|`.
- Requests at floor `n - 1`: floors are 0-indexed; the arithmetic is identical.
