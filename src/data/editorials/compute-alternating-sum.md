The alternating sum of an array is `nums[0] - nums[1] + nums[2] - nums[3] + ...`: add the even-indexed elements, subtract the odd-indexed ones. With `n <= 100` and values up to `100` there is no algorithmic trap at all - this is a spec-following problem, and the only mistakes available are arithmetic slips or over-engineering. The reference solution leans on parity directly: sum the two index-parity slices and subtract.

## Approach

- Even-indexed elements enter the total with a plus sign, odd-indexed elements with a minus sign, so the alternating sum is fully determined by the two parity classes.
- Slice the array into `nums[0::2]` (even indices) and `nums[1::2]` (odd indices); the extended-slice syntax keeps the two classes disjoint and covers every index.
- Return the difference of the two slice sums.

```text
return sum(nums[0::2]) - sum(nums[1::2])
```

The invariant is that every index falls into exactly one of the two parity classes, so splitting the alternating sum into the sum over even indices minus the sum over odd indices regroups the same terms with no element missed and none double-counted, regardless of the array's length or parity. A single loop carrying a running sign flip computes the identical value if you prefer to avoid materializing the slices; both forms traverse the array once and touch each element exactly once.

## Complexity

- **Time:** `O(n)` - one pass over the elements.
- **Space:** `O(n)` for the slices; a signed running accumulator instead uses `O(1)`.

## Edge cases

- Single element (`[100]`): the answer is the element itself.
- Odd length: the last index is even, so it is added, not subtracted.
- All elements equal: the answer is `0` for even length and the common value for odd length, since terms cancel in pairs.
- The result can be negative; nothing in the problem requires a positive return.