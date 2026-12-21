You are given an array `nums` (`n <= 100`, `1 <= nums[i] <= 100`). Return the first even integer, earliest by array index, that appears exactly once in `nums`, or -1 if none exists. The naive trap is a nested scan that re-counts occurrences for every candidate element, which is `O(n^2)`; the value range is tiny, so a count array turns each uniqueness check into `O(1)` and the whole problem into two linear passes.

## Approach

1. Count every value in an array of size 101 (values are in `[1, 100]`).
2. Scan `nums` in index order; the first even value whose count is 1 is the answer.
3. If no element qualifies, return -1.

```text
firstUniqueEven(nums):
    cnt = array of 101 zeros
    for x in nums:
        cnt[x] += 1
    for x in nums:
        if x is even and cnt[x] == 1:
            return x
    return -1
```

The first pass fixes the occurrence count of every value before any decision is made, so the second pass can test uniqueness in constant time per element. Because the second pass walks indices in increasing order, the first element satisfying both conditions is exactly the earliest such value, which is what the problem asks for. The count array is indexed by value, not by index, so duplicates collapse into one bucket and the "appears exactly once" test is a single lookup.

## Complexity

- **Time:** `O(n)` - two linear passes.
- **Space:** `O(1)` - the count array is bounded by the value range, not by `n`.

## Edge cases

- No even value at all: -1.
- An even value that appears twice: skipped, not unique.
- Odd values that appear once: ignored; only even values qualify.
- A single-element array: the element itself if even, else -1.
- The unique even value at the last index: found by the full scan.
- Values at the boundary of the range (1 and 100): the count array covers them.