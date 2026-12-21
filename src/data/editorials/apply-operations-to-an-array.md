The operations are defined sequentially: at step `i` compare the current `nums[i]` with `nums[i + 1]`, and if they are equal, double `nums[i]` and zero `nums[i + 1]`. Afterwards every zero is shifted to the end while the non-zeros keep their relative order. `n` is at most 2000, so speed is not the issue - the trap is semantics: applying all comparisons to the original array, or shifting zeros before running the operations, gives the wrong answer.

## The key observation

Operation `i` touches only positions `i` and `i + 1` after all earlier operations have already run, so a single left-to-right pass reproduces the sequential definition exactly. The shift is a stable partition: keep the non-zeros in order and pad with zeros.

## Approach

- Walk `i` from `0` to `n - 2`. Whenever `nums[i] == nums[i + 1]`, double `nums[i]` and set `nums[i + 1] = 0`.
- Allocate an output array of `n` zeros and a write index `w`. Scan the modified array; for each non-zero `x`, write `ans[w] = x` and increment `w`.
- Return `ans`. The untouched tail of `ans` is already zero.

```text
for i in 0..n-2:
    if nums[i] == nums[i + 1]:
        nums[i] = nums[i] * 2
        nums[i + 1] = 0

ans = [0] * n
w = 0
for x in nums:
    if x != 0:
        ans[w] = x
        w += 1
return ans
```

By induction on `i`, before operation `i` the array equals the result of the first `i` sequential operations: operation `i` reads exactly `nums[i]` and `nums[i + 1]`, which the induction hypothesis fixes, and writes only those two positions. After `n - 1` steps the array matches the specification. The compaction copies every non-zero exactly once in order, so `ans[0..w-1]` is the stable sequence of non-zeros and the rest is zero - precisely "all zeros shifted to the end".

## Complexity

- **Time:** `O(n)` - one pass of comparisons and one pass of compaction.
- **Space:** `O(n)` for the returned array, or `O(1)` extra if the compaction is done in place.

## Edge cases

- `[0, 1]` -> `[1, 0]`: no operation applies, only the shift.
- `[1, 1, 1, 1]` -> `[2, 2, 0, 0]`: pairs are consumed left to right; the doubled `2` is not merged with the next `1`.
- `[2, 2, 4]` -> `[4, 4, 0]`: the doubled `4` at index `0` is never compared with `4` at index `2`.
- Existing zeros: `[0, 0, 1]` keeps its zeros at the end.
- The last element is never doubled, but it can be zeroed.
- All elements equal: the result alternates doubled values and zeros until the shift.
