Plants sit at positions `0..n-1`, the river at `-1`, and the watering can holds `capacity` units. Water the plants strictly left to right; when the next plant cannot be completely watered, walk back to the river, refill, and return - refilling early is not allowed. Count total steps. With `n <= 1000` a step-by-step simulation would pass, but the trap is double counting or forgetting the return trip: a refill before plant `i` costs `i` steps back plus `i + 1` forward, not just `i + 1`.

## The key observation

Between refills the walk is one continuous left-to-right sweep: one step per plant. A refill before plant `i` replaces the single step `i-1 -> i` with the round trip `i-1 -> -1 -> i`, i.e. `i + (i + 1) = 2i + 1` steps. The rules force the refill exactly when the remaining water is less than `plants[i]`; it can happen at no other time.

## Approach

Track the remaining water and the step count. For each plant: if the water suffices, spend one step and subtract; otherwise reset the can to `capacity - plants[i]` and add `2i + 1` steps.

```text
ans = 0
water = capacity
for i, p in plants:
    if water >= p:
        water -= p
        ans += 1
    else:
        water = capacity - p
        ans += i * 2 + 1
return ans
```

The invariant is that after processing plant `i`, `ans` is the number of steps needed to have watered plants `0..i` and stand at position `i` with `water` units left. In the first branch we take one step and water the plant, so the invariant carries. In the second branch the rules leave no choice: we stand at `i-1`, cannot water plant `i`, so we must go to the river and come back - `i` steps to `-1` and `i + 1` steps to `i` - and the can then holds `capacity - plants[i]`. The greedy is therefore forced, not merely optimal, and at the end `ans` is the total for all plants.

## Complexity

- **Time:** `O(n)` - one pass.
- **Space:** `O(1)`.

## Edge cases

- Single plant: one step.
- `water == p`: the `>=` keeps it in the cheap branch; the can becomes empty and the next plant triggers a refill.
- The constraint `max(plants[i]) <= capacity` guarantees a refill always suffices - no plant is ever impossible.
- Every plant needs more than half the capacity: a refill before each, giving `1 + 3 + 5 + ... = n^2` steps.
- The answer is at most about `n * 2n`, comfortably within 32-bit range.
