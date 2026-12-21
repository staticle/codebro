A tourist must ride exactly one land ride and exactly one water ride, in either order. Each ride has an opening time and a duration; a ride starts at its opening time or any later moment, and finishing one ride lets the tourist board the other immediately if it is open. With up to `100` rides per category, even brute force over all `n · m` pairs per order would pass, but the reference does better with a reduction: for a fixed order, only one number about the first ride matters. The common mistake is enumerating pairs while forgetting that the second ride's start is a `max` of two times, not its opening time.

## The key observation

For a fixed order, the second ride starts at `max(firstEnd, itsOpening)`, which is non-decreasing in `firstEnd`. So among all choices of the first ride, the one that finishes earliest is never worse for any second ride — only `minEnd = min(opening + duration)` over the first category needs to be kept, and the choice of which specific first ride achieves it is irrelevant.

## Approach

- `calc(a1, t1, a2, t2)` assumes category 1 goes first: compute `minEnd` as the minimum `a1[i] + t1[i]`, then return the minimum over `j` of `max(minEnd, a2[j]) + t2[j]`.
- The answer is the minimum of `calc` applied in both orders.

```text
calc(a1, t1, a2, t2):
    minEnd = min over i of (a1[i] + t1[i])
    best = infinity
    for j:
        best = min(best, max(minEnd, a2[j]) + t2[j])
    return best

return min(
    calc(landStartTime, landDuration, waterStartTime, waterDuration),
    calc(waterStartTime, waterDuration, landStartTime, landDuration),
)
```

Correctness: for any fixed first ride `i`, the best finish is `min_j max(a1[i] + t1[i], a2[j]) + t2[j]`; because `max(·, open)` is monotone in its first argument, substituting the minimum `minEnd` for `a1[i] + t1[i]` cannot increase the minimum over `j`, so `calc` returns the optimal finish for that order. The tourist must take exactly one ride from each category, so trying both orders and taking the minimum covers every legal schedule, and waiting is modeled exactly by the `max`: a ride may start later than its opening time but never earlier. The first example shows the reduction paying off: land rides end at `6` and `9`, and only `minEnd = 6` is needed to score the water ride's finish of `9`, which beats the reverse order's best of `10`. All times are at most `2000`, so no overflow concerns arise.

## Complexity

- **Time:** `O(n + m)` — two linear scans per order, two orders.
- **Space:** `O(1)` extra.

## Edge cases

- The second ride is already open when the first finishes: the `max` picks the first ride's end time.
- The first ride finishes before the second opens: the tourist waits, and the `max` picks the opening time.
- Ties between an opening time and a finish time: `max` treats them as interchangeable, since boarding at the opening moment is allowed.
- Both orders can tie; the minimum simply returns the shared value.
- A category whose best ride differs by order: each order computes its own `minEnd`, so neither category's early finish is borrowed for the other order.