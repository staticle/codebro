`nums` holds distinct positive integers, and one right shift rotates the array one step. We need the minimum number of shifts that sorts it, or `-1`. With `n <= 100`, trying every rotation and comparing with the sorted array is the naive trap - it passes but hides the structure. A sortable rotation exists only when the array is an increasing run, one drop, and another increasing run whose values are all smaller than the first run's start.

## The key observation

If `nums` can be sorted by right shifts, it is a cyclic rotation of its sorted version. Read from index 0, it has an increasing prefix (the largest values), then the minimum element at index `i`, then an increasing suffix (the smallest values) whose every element is below `nums[0]`. Right-shifting `n - i` times moves that suffix to the front and produces the sorted array. So it is enough to find where the increasing prefix breaks and validate the tail.

## Approach

- Start `i = 1` and advance while `nums[i-1] < nums[i]`: `i` ends at the first index of the descending tail.
- Start `k = i + 1` and advance while `nums[k-1] < nums[k]` and `nums[k] < nums[0]`: the tail must be increasing and entirely below the prefix's first value.
- If `k < n`, the tail is not a valid sorted remainder, so return `-1`; otherwise return `n - i` (which is `0` when the array is already sorted, because then `i = n`).

```text
i = 1
while i < n and nums[i - 1] < nums[i]:
    i += 1
k = i + 1
while k < n and nums[k - 1] < nums[k] and nums[k] < nums[0]:
    k += 1
return -1 if k < n else n - i
```

If the scan reaches `k == n`, the prefix `nums[0..i-1]` is increasing, the suffix `nums[i..n-1]` is increasing, and every suffix value is below `nums[0]` (the `k` condition checked each of them). Since the prefix is increasing, `nums[0]` is its minimum, so all suffix values are smaller than all prefix values; and the suffix is increasing, so `nums[i]` is the global minimum. Hence the sorted order is exactly the suffix followed by the prefix, obtained by `n - i` right shifts.

Conversely, if some rotation is sorted, the increasing prefix must end exactly at the minimum's index `i`, the remainder must be increasing, and every suffix value must be below `nums[0]`; otherwise the scan stops early and correctly returns `-1`. An already sorted array has `i = n` and yields `0`.

## Complexity

- **Time:** `O(n)` - each index is inspected a constant number of times.
- **Space:** `O(1)` extra.

## Edge cases

- `[1]`: `i = 1`, `k = 2`, answer `0`.
- Already sorted: answer `0`.
- `[2, 1]`: answer `1`.
- `[2, 1, 4]`: `4` is not below `2`, answer `-1`.
- `[3, 1, 2]`: answer `2` (`[2, 3, 1]`, then `[1, 2, 3]`).
- `[3, 4, 5, 1, 2]`: answer `2`.
- Duplicates would break the strict comparisons, but the constraints guarantee distinct values.
- The answer is always in `[0, n-1]`; right-shifting `n` times is the identity and is never needed.
