Delete exactly one element from a binary array and return the longest run of `1`s in what remains. The constraint that matters is `n <= 10^5`: trying every deletion is `O(n^2)`. The subtle trap is the mandatory deletion - a sliding window that allows one zero and returns its width gives the wrong answer for an all-ones array (`n` instead of `n - 1`), because no zero is ever consumed. Prefix and suffix run lengths avoid both problems with one pass each.

## Approach

- `left[i]` = number of consecutive `1`s ending at index `i - 1` (the run just before position `i`), for `i` in `1..n`.
- `right[i]` = number of consecutive `1`s starting at index `i`, for `i` in `0..n-1`.
- For each deletion index `i`, deleting `nums[i]` joins the run on its left with the run on its right, of size `left[i] + right[i + 1]`. Take the maximum over all `i`.

```text
n = len(nums)
left = [0] * (n + 1)
right = [0] * (n + 1)
for i in 1 .. n:
    if nums[i - 1] == 1:
        left[i] = left[i - 1] + 1
for i in n - 1 down to 0:
    if nums[i] == 1:
        right[i] = right[i + 1] + 1
return max(left[i] + right[i + 1] for i in 0 .. n - 1)
```

Every term `left[i] + right[i + 1]` is achievable: delete index `i` and the two runs merge, or one of them is empty at a boundary. Conversely, take any run in the array after deleting `i`. If it crosses the deletion point it is exactly the merged run, bounded by a zero or an end on each side, so it equals `left[i] + right[i + 1]`. If it lies entirely left of `i`, ending at some `b`, then deleting `b + 1` yields a term at least as large; if it lies entirely right, starting at some `a`, deleting `a - 1` does the same. So the maximum of the terms equals the best achievable run. The mandatory deletion is baked in: even when `nums[i] = 1`, the formula excludes it, which is why an all-ones array gives `n - 1`.

## Complexity

- **Time:** `O(n)` - two linear fills and one linear maximum.
- **Space:** `O(n)` for the two run arrays.

## Edge cases

- All ones: `n - 1`, since one element must go.
- All zeros: `0`.
- `n = 1`: `0`, no `1` can remain.
- A single zero: `n - 1`, the whole array minus the deleted zero.
- Zeros at the ends: deleting one merges on only one side, and empty runs contribute `0`.
