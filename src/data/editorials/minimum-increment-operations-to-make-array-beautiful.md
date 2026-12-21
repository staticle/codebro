You are given an integer array `nums` and an integer `k`. In one operation you may increase any element by 1, and an array is beautiful when every subarray of length 3 or more has a maximum of at least `k`. Return the minimum number of increments needed.

Since `n` can be $10^5$, deciding per window how much to raise its maximum is too slow if done naively. Also, raising an element above `k` is never useful: `max(k - x, 0)` is exactly the cost of making `x` usable as a window maximum.

## The key observation

A longer subarray contains a length-3 window, and the longer subarray's maximum is at least that window's maximum. So the condition for length-3 windows implies the condition for every longer subarray, and the reverse is trivial: the array is beautiful exactly when no three consecutive elements are all below `k`.

Equivalently, choose a set of positions that intersects every window of three consecutive indices and pay `max(k - x, 0)` per chosen position; choosing an element already at least `k` is free. Such a set hits every window exactly when consecutive chosen positions are at most 2 apart, the first choice is within the first three indices, and the last choice is within the last three.

## Approach

Sweep left to right with a DP whose state is the distance to the most recent chosen position. Let `f`, `g`, `h` be the minimum cost after the processed prefix when the last chosen index is 2, 1, or 0 positions back. Choosing the current element is always allowed and costs `min(f, g, h) + max(k - x, 0)`. Skipping is allowed only from `g` and `h`; skipping from `f` would leave three consecutive positions unchosen. The shifts `f = g`, `g = h` encode exactly those skips. All states start at 0, which plays the role of virtual chosen positions before the array so the first choice may be delayed at most two indices.

```text
f = g = h = 0
for x in nums:
    cost = max(k - x, 0)
    new_h = min(f, g, h) + cost
    f, g, h = g, h, new_h
return min(f, g, h)
```

After each iteration, `f`, `g`, `h` are the cheapest ways to cover every fully-processed window whose last chosen index is respectively `i-2`, `i-1`, `i`. This holds by induction: every valid choice sequence ends in one of those states, and the recurrence lists exactly the valid ways to reach them. At the end every window lies inside the array, so the answer is the best of the three states, all of which put the last choice within the final window.

## Complexity

- **Time:** $O(n)$ - one constant-time transition per element.
- **Space:** $O(1)$ - three DP values.

## Edge cases

- `n = 3`: one window, so the answer is the smallest of the three costs.
- Already beautiful: every window has an element at least `k`, so cost 0 is reachable.
- `k = 0`: every cost is 0 and the answer is 0.
- All elements far below `k`: the DP still raises only one element per window.
- Answers up to about $10^5 \cdot 10^9$: use 64-bit integers (the C++ reference uses `long long`).
