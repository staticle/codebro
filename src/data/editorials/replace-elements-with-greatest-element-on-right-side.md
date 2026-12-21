Replace every element of `arr` with the greatest element strictly to its right, and the final element with `-1`, returning the array. The naive approach rescans the suffix for every index, which is `O(n^2)` with `n` up to `10^4` - too slow in spirit even if it squeaks by. The right way notices that the suffix maximum can be carried along a single right-to-left pass.

## Approach

- Start with `mx = -1`, which is the suffix maximum for the last element (the empty suffix).
- Walk `i` from the last index down to `0`.
- Save `x = arr[i]`, write `arr[i] = mx`, then update `mx = max(mx, x)`.
- Return `arr`.

```text
mx = -1
for i from n - 1 down to 0:
    x = arr[i]
    arr[i] = mx
    mx = max(mx, x)
return arr
```

Before iteration `i`, `mx` equals the maximum of `arr[i+1..n-1]`, taking the empty suffix as `-1`. Writing `mx` into `arr[i]` is therefore exactly the required replacement, and the subsequent update restores the invariant for `i - 1` because `arr[i..n-1]` is the old suffix plus `x`. The last element receives `-1` from the initial value, and the first element's replacement is the maximum of everything after it.

The in-place trick is safe because `x` is saved before the overwrite; the old value is never needed again.

## Complexity

- **Time:** `O(n)` - one pass, constant work per element.
- **Space:** `O(1)` extra - only `mx` and `x`; the output reuses the input array.

## Edge cases

- A single element becomes `[-1]`.
- A strictly increasing array turns each element into its right neighbor, ending with `-1`.
- Duplicates are handled naturally: `max` keeps the value.
- Large values (`10^5`) need no special care.
- The function mutates and returns the same array, which the driver treats as the result.
