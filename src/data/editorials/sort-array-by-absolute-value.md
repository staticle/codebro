We must rearrange an integer array `nums` (`n <= 100`, values in `[-100, 100]`) in non-decreasing order of absolute value, and any rearrangement satisfying the condition is accepted. The tempting traps are two pointers converging from both ends - a technique that needs a sorted input to start from - or hand-pairing `+v` and `-v` values. The ordering is fully determined by the keys $|x|$, so a keyed sort is the entire problem; the small constraints mean even a quadratic method would pass.

## Approach

Sort with the absolute value as the key: `sorted(nums, key=abs)`. Python's sort is stable, so equal absolute values keep their original relative order; that detail is irrelevant to correctness because any arrangement of ties is accepted, but it makes the output deterministic. Signs play no role in the ordering since $|-v| = |v|$, so a negative and a positive of the same magnitude are interchangeable at the same position - the example `[-100, 100]` accepts `[100, -100]` just as well.

```text
key(x) = |x|
return nums arranged in non-decreasing order of key(x)
```

Correctness follows from the definition of sorting: arranging by a key produces a sequence whose keys are non-decreasing, which is exactly the required condition, and a sort only rearranges - it never drops or duplicates elements. Because the problem accepts any permutation meeting the condition, no tie-breaking rule is needed and the stability of the underlying sort is a free bonus rather than a requirement.

## Complexity

- **Time:** `O(n log n)` comparisons.
- **Space:** `O(n)` for the sorted copy produced by `sorted`; an in-place comparator sort (such as JavaScript's `Array.sort`) needs only `O(log n)` auxiliary space.

## Edge cases

- Equal absolute values with opposite signs (`[-100, 100]`): either order is accepted.
- Zeros: key `0` sorts first; multiple zeros stay adjacent.
- Single element: trivially sorted.
- All-negative or all-positive input: keys are just magnitudes, no sign handling needed.
- Ties in magnitude are resolved arbitrarily, so no comparison of the original values is ever required.
