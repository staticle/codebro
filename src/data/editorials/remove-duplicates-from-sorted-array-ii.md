You are given a sorted array and must remove duplicates in place so that each value appears at most twice, keeping the relative order, and return the new length `k`. The first `k` slots of the array must hold the result; the rest is irrelevant. The `O(1)` extra memory requirement is the constraint that matters - allocating a second array or a hash map of counts is the naive trap, even though both are easy.

A second trap is to delete elements one by one from the middle of the array: each deletion shifts the tail, giving quadratic time.

## The key observation

Because the array is sorted, equal values are contiguous. So "at most twice" only needs a comparison with what was written two positions ago: if the last two written values are both `x`, the next `x` must be skipped; otherwise it is safe to write. No counts and no hash map are needed - the sorted order carries that information.

## Approach

Keep a write index `k` (the length of the filtered prefix) and scan the array with a read pointer:

- `k = 0`.
- For each `x` in `nums`, in order:
  - If `k < 2` or `x != nums[k - 2]`: write `nums[k] = x` and increment `k`.
  - Otherwise skip `x`.
- Return `k`.

```text
k = 0
for x in nums:
    if k < 2 or x != nums[k - 2]:
        nums[k] = x
        k += 1
return k
```

The first two elements are always kept (`k < 2`). After that, `nums[k - 2]` is the second-to-last written value. If `x` equals it, then `nums[k - 2]` and `nums[k - 1]` are both `x` - two copies are already stored - so writing another would make three. If `x` differs, at most one `x` is stored, so writing is fine.

The read and write pointers share the array. This is safe because `k` never exceeds the read index: a write only touches slots that have already been read, so the scan still sees the original values. Iterating with a for-each over the array while writing behind the iterator is exactly this pattern.

Correctness: after processing a prefix, `nums[0..k-1]` is the desired result for that prefix - sorted, each value at most twice, relative order preserved. The argument above shows a new value is written exactly when it would not create a third copy, and because the input is sorted, equal values arrive consecutively, so no later value can make an earlier decision wrong. At the end the whole array has been processed and `k` is the answer length.

## Complexity

- **Time:** `O(n)` - one pass, constant work per element.
- **Space:** `O(1)` - only the write index.

## Edge cases

- Length 0, 1 or 2 - everything is kept, `k = n`.
- All elements equal - the result is two copies.
- Already distinct - the array is unchanged and `k = n`.
- Exactly two copies of a value - both kept.
- Negative values - the comparison is value-based, nothing special.
