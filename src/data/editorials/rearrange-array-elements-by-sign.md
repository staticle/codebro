`nums` has even length with as many positives as negatives, and must be rearranged so signs alternate starting with a positive, while the relative order of the positives and of the negatives is preserved. With `n` up to `2 * 10^5`, `O(n^2)` insertion-style fixes and in-place swaps that scramble the order are both out; the return value is a new array, so the elements can be placed directly at their final indices.

## Approach

Allocate `ans` of length `n`. Keep two write pointers: `i = 0` for the even slots (positives) and `j = 1` for the odd slots (negatives). Scan `nums` from left to right and write a positive at `ans[i]`, advancing `i` by 2, or a negative at `ans[j]`, advancing `j` by 2. Because the counts are equal (`n/2` of each), the even slots are exactly filled by the positives and the odd slots by the negatives, and neither pointer ever needs to skip a slot.

```text
ans = new array of length n
i = 0
j = 1
for x in nums:
    if x > 0:
        ans[i] = x
        i += 2
    else:
        ans[j] = x
        j += 2
return ans
```

The invariant is that after processing a prefix of `nums`, every positive seen sits in an even slot in its original relative order, every negative sits in an odd slot in its original relative order, and the slots written so far are exactly the even slots before `i` and the odd slots before `j`. Each new element is appended after all elements of its sign, which preserves the order, and the parity of its slot guarantees the sign alternation. At the end all `n` slots are written: `n/2` positives in the `n/2` even slots and `n/2` negatives in the `n/2` odd slots, so the array is a permutation of the input with alternating signs starting positive.

## Complexity

- **Time:** `O(n)` - one scan with `O(1)` work per element.
- **Space:** `O(n)` for the result array.

## Edge cases

- `n = 2` with `[-1, 1]`: result `[1, -1]`.
- All negatives before all positives: order within each sign is kept.
- Interleaved input: positives fill even slots in encounter order, negatives odd slots.
- No zeros are possible by the constraints (`1 <= |nums[i]|`), so `x > 0` is a complete sign test.
- Equal counts are guaranteed, so every slot is filled and no leftover element needs a fallback placement.
