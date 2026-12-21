Alice has rented every floor from `bottom` to `top` inclusive, and some of those floors are marked special. We need the longest stretch of consecutive non-special floors. Since `top` can be `10^9`, walking every floor is the naive trap; the `special` array, with at most `10^5` entries, is the only thing that can break a stretch.

## The key observation

Sorting the special floors turns the rented range into a small number of gaps: before the first special floor, between each pair, and after the last one. Every maximal run of ordinary floors is exactly one of these gaps, so the answer is the largest gap length.

## Approach

- Sort `special` in increasing order.
- Measure the prefix gap `special[0] - bottom`.
- Measure the suffix gap `top - special[-1]`.
- For each adjacent pair `x, y`, measure `y - x - 1`, excluding both special endpoints.
- Return the maximum of all measured gaps.

```text
sort(special)
ans = max(special[0] - bottom, top - special[-1])
for i from 1 through len(special)-1:
    ans = max(ans, special[i] - special[i-1] - 1)
return ans
```

After sorting, the special floors partition `[bottom, top]` into disjoint open gaps plus the two boundary gaps. The formulas count exactly the integers strictly between consecutive special floors, and exactly the integers from `bottom` up to the first special floor or from the last special floor to `top`. Every non-special floor lies in exactly one such gap, and every gap consists entirely of non-special floors, so taking the maximum is exact. No floor is counted twice.

## Complexity

- **Time:** `O(k log k)` for sorting `k = len(special)`, then `O(k)` for the scan.
- **Space:** `O(k)` auxiliary in the worst case for the sort; the scan uses `O(1)`.

## Edge cases

- `special` contains every rented floor: all gaps have length zero, so the answer is `0`.
- `bottom` or `top` is special: the corresponding boundary gap is zero.
- Only one special floor: the answer is the larger of the two boundary gaps.
- Special floors at both ends: only the internal gaps matter.
- All special floors clustered in the middle: one of the boundary gaps is likely the answer.
- Large coordinates: only subtraction is used, and the result fits in a 32-bit integer for the given range.
