Given an array of positive integers (not necessarily distinct), return the lexicographically largest permutation that is strictly smaller than `arr` and obtainable with exactly one swap - or `arr` itself if no such permutation exists. The naive trap is enumerating all $O(n^2)$ swaps and taking the maximum: with `n` up to $10^4$ there are $10^8$ pairs, and handling duplicates that way tends to produce a permutation equal to `arr` or to miss the true maximum. The structure of the array makes a linear scan enough.

## Approach

Find the rightmost descent - the largest index `i` with `arr[i-1] > arr[i]`:

1. Scan `i` from `n-1` down to 1. Because this is the rightmost descent, the suffix `arr[i..]` is non-decreasing.
2. Scan `j` from `n-1` down to `i`. The first `arr[j] < arr[i-1]` encountered is the **largest** value below the pivot, since the suffix is sorted ascending from the right.
3. Skip equal values with `arr[j] != arr[j-1]`, which walks to the **leftmost** occurrence of that value.
4. Swap `arr[i-1]` with `arr[j]` and return.

```text
for i = n-1 down to 1:
    if arr[i-1] > arr[i]:
        for j = n-1 down to i:
            if arr[j] < arr[i-1] and arr[j] != arr[j-1]:
                swap(arr[i-1], arr[j])
                return arr
return arr
```

Why this is the largest smaller permutation: any swap entirely inside the non-decreasing suffix either leaves it unchanged (equal values) or makes it larger (a bigger value moves left), so a smaller permutation must touch some index at or before `i-1`. Among those, changing the latest possible index keeps the longest identical prefix, which is lexicographically best - hence the rightmost descent. At the pivot we must place a smaller value, and the largest smaller value maximizes that position. Among its equal copies, swapping with the leftmost one is best: the pivot lands earlier, so the larger pivot value outranks the small values that stay before the rightmost copy. For example, in `[3,1,2,2]`, swapping with the leftmost 2 gives `[2,1,3,2]`, while the rightmost gives the smaller `[2,1,2,3]`.

If no descent exists, the array is non-decreasing, already the smallest permutation of its multiset, so no smaller one-swap permutation exists and `arr` is returned.

## Complexity

- **Time:** `O(n)` - the outer scan and the inner scan together touch each index a constant number of times.
- **Space:** `O(1)` - the swap is in place.

## Edge cases

- Already non-decreasing, e.g. `[1,1,5]`: returned unchanged.
- All elements equal: no descent, unchanged.
- Single element: no pair to swap, unchanged.
- Strictly decreasing, e.g. `[3,2,1]`: the descent is at the end and `[3,1,2]` is returned.
- Duplicate smaller values, e.g. `[3,1,1,3]`: `[1,3,1,3]`, not `[1,1,3,3]`.
- Values equal to the pivot in the suffix, e.g. `[2,2,1]`: the strict `<` test skips them, so the swap uses a genuinely smaller value and yields `[2,1,2]`.
