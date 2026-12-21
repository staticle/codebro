`nums` holds `2n` integers: for some unknown positive `arr` and positive `k`, exactly `n` of them are `arr[i] - k` and the rest are `arr[i] + k`, shuffled together. Recover any valid `arr`. Here `n <= 1000`, so `2n <= 2000` elements - small enough for a quadratic candidate check. The naive trap is to assume `k` is the gap between the two smallest values, or to split the sorted array into halves and pair them blindly; neither is forced, and the answer may not be unique.

## The key observation

Sort `nums`. The minimum `nums[0]` cannot be a `higher` element - it is the smallest number present - so it is `arr[j] - k` for some `j`, and its partner `arr[j] + k` is also in `nums`. Therefore `2k = nums[i] - nums[0]` for some `i >= 1`, and every valid `k` is among these at most `2n - 1` candidates. For a fixed `d = 2k`, the pairing is forced greedily: the smallest unused element is always a `lower`, and its partner must be exactly `d` above it.

## Approach

Try each candidate `i`. Skip it when `d == 0` (that would give `k = 0`) or `d` is odd (`k` would not be an integer). Mark `nums[i]` used, start `ans` with the midpoint of `nums[0]` and `nums[i]`, then sweep two pointers: `l` finds the smallest unused element, `r` finds the first element at least `d` above it. If the gap is exactly `d`, pair them, record the midpoint, and advance both; otherwise this `k` is impossible. Return the first candidate that recovers all `n` pairs.

```text
sort nums
for i in 1..2n-1:
    d = nums[i] - nums[0]
    if d == 0 or d is odd: continue
    used = [false] * 2n
    used[i] = true
    ans = [(nums[0] + nums[i]) // 2]
    l, r = 1, i + 1
    while r < 2n:
        while l < 2n and used[l]: l += 1
        while r < 2n and nums[r] - nums[l] < d: r += 1
        if r == 2n or nums[r] - nums[l] > d: break
        used[r] = true
        ans.append((nums[l] + nums[r]) // 2)
        l, r = l + 1, r + 1
    if len(ans) == n: return ans
return []
```

For a fixed `d`, the smallest unused element `x` must be a lower: if it were an upper, its lower `x - d` would be unused and smaller. Its partner has to be exactly `x + d`. If the next available element is larger than `x + d`, the elements in between can never be uppers - the gap to any later, larger lower only shrinks - so no completion exists and rejecting is safe. If the gap is exactly `d`, the pair is forced and an exchange argument shows no valid completion is lost. The outer loop covers every possible `k`, so the first success is valid.

## Complexity

- **Time:** `O(n^2)` - up to `2n - 1` candidates, each validated in `O(n)` with two pointers over at most 2000 elements; sorting is `O(n log n)`.
- **Space:** `O(n)` for the used array and the answer.

## Edge cases

- `n = 1`: two numbers, always paired - the midpoint is the single `arr` element and `k` is half their gap.
- `d` odd: `k` would be fractional, skip.
- `d = 0`: `k = 0`, forbidden - this matters with duplicate values.
- Duplicates: `[1,1,3,3]` gives `arr = [2,2]` with `k = 1`.
- The problem guarantees at least one valid array, so the final fallback is never reached on real input.
