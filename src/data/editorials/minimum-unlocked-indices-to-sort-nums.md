`nums` holds only 1, 2 and 3, and `locked[i] = 1` means index `i` cannot serve as the left index of a swap. A swap of `i, i+1` is legal only when `nums[i] - nums[i+1] == 1` and `locked[i] == 0`, and you may unlock indices at one operation each. With `n` up to 10^5, simulating swaps and unlocking on demand is fragile - the answer has a closed form.

## The key observation

- Only `(2,1)` and `(3,2)` pairs can ever swap, so the relative order of a 3 and a 1 never changes. If `first3 < last1`, a 3 starts left of a 1 and sorting is impossible: return -1.
- Otherwise every inversion is a 2 before a 1 or a 3 before a 2. For `first2 <= i < last1`, a 2 lies left of boundary `i` and a 1 right of it, and finally no 2 is left of a 1 - so boundary `i` must witness a `(2,1)` swap, requiring `locked[i] = 0`.
- Symmetrically, every `i` in `[first3, last2)` must witness a `(3,2)` swap.
- Unlocking exactly those suffices: swapping any adjacent descending pair at an unlocked boundary strictly drops the inversion count, and a stuck state has no `(3,1)` inversion, so an adjacent descent would be a `(2,1)` or `(3,2)` whose boundary is unlocked - contradiction.

## Approach

One pass records `first2, last2, first3, last1` (defaults `n` and `-1`), the impossible check runs on the extremes, and a second pass counts locked indices in the union of the two half-open intervals.

```text
first2 = first3 = n; last1 = last2 = -1
for i, x in nums:
    if x == 1: last1 = i
    elif x == 2: first2 = min(first2, i); last2 = i
    else: first3 = min(first3, i)
if first3 < last1: return -1
ans = 0
for i, st in locked:
    if st and (first2 <= i < last1 or first3 <= i < last2): ans += 1
return ans
```

Each boundary in the union is necessary by the crossing argument: the number of inversions of that type across it starts positive and ends at zero, and only a swap of that exact type at that exact boundary reduces it. The unlocked set is sufficient because the swap process cannot terminate anywhere but the sorted array: any non-sorted state without a `(3,1)` inversion has an adjacent descent of type `(2,1)` or `(3,2)`, whose boundary is in the union and therefore unlocked. Hence the minimum number of unlocks is exactly the number of locked boundaries in the union.

## Complexity

- **Time:** `O(n)` - two linear passes.
- **Space:** `O(1)`.

## Edge cases

- Already sorted: both intervals are empty, answer 0.
- No 2s or no 3s: the corresponding interval is empty.
- A 3 left of a 1 returns -1 even if every index is unlocked (example 3).
- All required indices locked: every one is counted.
- Values repeated many times: only the extremes `first*` and `last*` matter.
