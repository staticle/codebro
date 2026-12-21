`flowers[i]` flowers already sit in garden `i`, you may plant up to `newFlowers` more (up to `10^10`), and a garden is complete at `target` or more. Total beauty is `complete * full + min(incomplete) * partial`, with the second term dropped when nothing is incomplete. Return the maximum beauty. The naive trap is to greedily complete as many gardens as possible: completing everything can be worse than leaving a few incomplete with a high minimum, as the second example shows. Trying every distribution of flowers is exponential.

## The key observation

Sort the gardens. If `x` gardens are complete, we may assume they are the `x` largest ones - completing a smaller garden while a larger one stays incomplete is never better, since swapping their roles uses no more flowers and changes nothing else. The remaining `n-x` smallest gardens contribute `partial` times their minimum, and with leftover flowers the best we can do for that minimum is to raise a prefix of them evenly as high as possible.

## Approach

Build prefix sums `s` of the sorted array. Let `x` start at the number of gardens already at `target`, and try every `x` up to `n`. To move from `x` to `x+1`, pay `max(target - flowers[n-x], 0)` to complete the next garden; if the budget goes negative, stop. With the rest, binary search the largest index `l` in the incomplete region such that raising `flowers[0..l]` to `flowers[l]` costs `flowers[l]*(l+1) - s[l+1] <= remaining`. Then `y = min(flowers[l] + remaining/(l+1), target - 1)` is the achievable minimum, capped so the gardens stay incomplete. Record `x*full + y*partial`.

```text
sort flowers
s = prefix sums
x = count of flowers >= target
ans = 0
while x <= n:
    if x > 0: newFlowers -= max(target - flowers[n - x], 0)
    if newFlowers < 0: break
    binary search largest l <= n - x - 1 with
        flowers[l] * (l + 1) - s[l + 1] <= newFlowers
    y = 0
    if such l exists:
        cost = flowers[l] * (l + 1) - s[l + 1]
        y = min(flowers[l] + (newFlowers - cost) // (l + 1), target - 1)
    ans = max(ans, x * full + y * partial)
    x += 1
return ans
```

For a fixed `x`, maximizing the minimum of the incomplete gardens is exactly what raising a prefix evenly does: any other distribution either spends flowers on gardens above the minimum or leaves a lower one, and the binary search finds the highest level whose cost fits. The cap `target - 1` keeps the count of complete gardens honest. Enumerating `x` covers every possible number of complete gardens, and the best `y` for each is computed, so the maximum over all `x` is optimal. When `x = n` the incomplete region is empty and `y = 0`.

## Complexity

- **Time:** `O(n log n)` - the sort plus `n` binary searches over prefix sums.
- **Space:** `O(n)` for the prefix sums.

## Edge cases

- Every garden already complete: only `x = n` is affordable, beauty `n * full`.
- `newFlowers` far beyond what is needed: completing all is considered, but a high partial minimum may still win.
- `target = 1`: all gardens are complete immediately and `y` is capped at 0.
- Leftover flowers are allowed to go unused.
- Use 64-bit arithmetic: `newFlowers`, the prefix costs and the beauty can all exceed 32 bits.
