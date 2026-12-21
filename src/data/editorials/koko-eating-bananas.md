Each hour Koko picks one pile and eats up to `k` bananas from it, finishing the pile if it has fewer; leftovers never carry to another hour. At speed `k`, pile `x` therefore costs `ceil(x / k)` hours, and we need the smallest `k` with `sum(ceil(piles[i] / k)) <= h`. The constraint that matters is `h >= piles.length`: at `k = max(piles)` every pile takes exactly one hour, so a feasible speed always exists. Naive traps are scanning `k` upward (up to `10^9` candidates, each check `O(n)`) and simulating hour by hour.

## The key observation

Feasibility is monotone: if `k` finishes in time, every larger speed does too, because each `ceil(x/k)` can only shrink. The feasible speeds form a suffix of the integers, so the answer is its first element - a binary search over `[1, max(piles)]`.

## Approach

- Set `l = 1`, `r = max(piles)`.
- While `l < r`: take `mid = l + (r - l) / 2` and compute `hours = sum((x + mid - 1) / mid)`.
- If `hours <= h`, `mid` is feasible: `r = mid`; otherwise `l = mid + 1`.
- Return `l`.

`(x + k - 1) / k` is integer ceiling. The hour sum can reach `piles.length * 10^9 = 10^13`, so the accumulator needs 64 bits (and so does `x + mid - 1` in the worst case).

```text
l = 1
r = max(piles)
while l < r:
    mid = l + (r - l) / 2
    hours = 0
    for x in piles:
        hours += (x + mid - 1) / mid
    if hours <= h:
        r = mid
    else:
        l = mid + 1
return l
```

`hours(k)` is exactly the hours needed at speed `k`, since piles are independent and each takes `ceil(x/k)`. Because feasibility is monotone, the loop keeps the answer inside `[l, r]`: a feasible `mid` cannot be beaten by anything above it as the first feasible value, and an infeasible one excludes everything at or below it. When `l == r` the value is feasible (the initial `r` is feasible because `h >= n`) and every smaller value was excluded, so it is the minimum.

## Complexity

- **Time:** `O(n log max(piles))` - about 30 feasibility checks for the limits, each scanning all piles.
- **Space:** `O(1)` beyond the input.

## Edge cases

- `h == piles.length`: the answer is `max(piles)`, since one less forces the largest pile to take two hours.
- `h` at least the total banana count: `k = 1` is feasible and returned.
- A single pile: binary search finds `ceil(pile / h)`.
- All piles equal to 1: `r = 1`, the loop does not run.
- Very large piles: guard the hour sum against 32-bit overflow.
