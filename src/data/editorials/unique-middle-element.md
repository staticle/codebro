Given an odd-length integer array, return whether the element at the middle index appears exactly once in the array. The constraints are tiny - `n <= 100`, `n` odd, values from 1 to 100 - so the trap is importing machinery: sorting the array, building a frequency map, or scanning with two pointers, none of which earn anything over a single count.

## Approach

- The middle index of an odd-length array is `n // 2` by integer division: for `[1, 2, 3]` it is index 1.
- Read that value and count its occurrences across the whole array.
- Return `true` exactly when the count is 1.

```text
m = nums[len(nums) // 2]
return count of m in nums == 1
```

Correctness reduces to the definition. "Appears exactly once" is a global frequency property, and a full scan counts every occurrence regardless of position, so the middle element is classified correctly whether it sits alone, repeats, or is flanked by copies at both ends. The check is order-independent: a value that also appears at index 0 and index `n - 1` is still rejected, and one that appears only at `n // 2` is accepted. Because `n` is odd, the middle index is unambiguous - for length `2m + 1` the center is `m`, and integer division recovers it exactly, with no rounding to argue about. The scan visits each element exactly once and compares against a single value, so it neither misses nor double-counts occurrences.

## Complexity

- **Time:** `O(n)` for the counting scan.
- **Space:** `O(1)` beyond the input.

## Edge cases

- `n = 1`: the single element is trivially unique; the answer is `true`.
- Middle value repeated at the ends, e.g. `[1, 2, 1]`: the count is 2, answer `false`.
- All elements equal and `n >= 3`: answer `false`.
- Middle value present once in the middle but the array contains many duplicates elsewhere: still `true` - only the middle element's count matters.
- Values at the extremes of the range 1..100: irrelevant to the verdict; the count handles any value.
