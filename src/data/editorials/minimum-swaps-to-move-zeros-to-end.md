Move all zeros to the end of `nums` using the fewest swaps of any two positions. Since a swap can exchange arbitrary indices, the order of the non-zeros is irrelevant - only which zeros must travel matters. With `n <= 100`, the counting is simple; the trap is simulating swaps literally instead of counting mismatches.

## Approach

Use two pointers. `i` scans right for a zero sitting in the front region; `j` scans left for a non-zero sitting in the back region. Whenever `i < j`, one swap fixes that zero and that non-zero simultaneously: count it, then advance both pointers past the resolved positions. Stop when the pointers meet or run out of array.

```text
ans = 0
i = 0
j = n - 1
while i < j:
    while i < n and nums[i] != 0:
        i += 1
    while j > 0 and nums[j] == 0:
        j -= 1
    if i >= j:
        break
    ans += 1
    i += 1
    j -= 1
return ans
```

Correctness: with `z` zeros total, any final valid arrangement has the zeros exactly in the last `z` positions, and swapping a front zero with a back non-zero moves one zero into that block while leaving everything else in place. The answer is therefore the number of zeros outside the final block - equivalently the number of mismatched (zero-in-front, non-zero-in-back) pairs. The pointers pair the leftmost unresolved zero with the rightmost unresolved non-zero; each counted swap resolves exactly one of each, and the inner scans skip positions already resolved, so the count is both achievable and a lower bound. When the pointers cross, no mismatched pair remains.

## Complexity

- **Time:** `O(n)` - each pointer traverses the array once.
- **Space:** `O(1)`.

## Edge cases

- No zeros, or zeros already at the end: the pointers meet immediately and the answer is 0.
- All zeros: `i` runs to `n` and `j` to 0, so the loop breaks with 0.
- `[0,1,0,3,12]`: two mismatched pairs, answer 2.
- A zero landing inside the final zero block needs no move; the scans never pair it.
- Non-zero values up to 100: only equality with 0 is ever tested.