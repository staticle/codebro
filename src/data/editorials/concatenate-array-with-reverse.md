Build an array `ans` of length `2n` whose first half is `nums` and whose second half is `nums` reversed. The construction is trivial, but the index arithmetic is where bugs hide: the reversed copy starts at offset `n` and must read `nums` backwards, and a one-element input must yield `[x, x]`.

## Approach

Allocate `ans` with `2n` slots and fill both halves in a single pass. For each index `i`, write `nums[i]` to `ans[i]` and `nums[n - 1 - i]` to `ans[i + n]`.

```text
n = len(nums)
ans = array of size 2n
for i in 0 .. n - 1:
    ans[i] = nums[i]
    ans[i + n] = nums[n - 1 - i]
return ans
```

Correctness is a two-part check. The first write guarantees `ans[i] = nums[i]` for every `i < n`, which is the front half of the specification. For the back half, as `i` ranges over `0 .. n - 1`, the expression `n - 1 - i` ranges over `n - 1 .. 0`, so positions `ans[n] .. ans[2n - 1]` receive `nums[n - 1], nums[n - 2], ..., nums[0]` in that order - the reversed sequence placed at offset `n`, exactly as `ans[i + n] = nums[n - i - 1]` requires. Every slot of `ans` is written exactly once, so no value is skipped or overwritten.

## Complexity

- **Time:** `O(n)` - one pass writing `2n` slots.
- **Space:** `O(n)` for the output array.

## Edge cases

- `n = 1`: `ans = [nums[0], nums[0]]`; the mirror index `n - 1 - i` is `0` for the only `i`.
- All-equal input: the reversal is invisible, but the layout is still `2n` long.
- Values up to 100: nothing is computed, only copied, so no overflow concerns.
- The loop bound is `n - 1`, never `2n`, so the second half is filled by the offset write, not by a second iteration range.