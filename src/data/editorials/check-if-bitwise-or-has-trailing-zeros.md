Decide whether some subset of at least two elements has a bitwise OR with at least one trailing zero. With `n <= 100` one could enumerate subsets, but the property collapses to a parity count.

## The key observation

A number has a trailing zero exactly when it is even, i.e. its least significant bit is 0. The least significant bit of an OR is the OR of the least significant bits, so the OR is even exactly when every selected number is even. Adding more elements can never turn an even OR odd, so the question is simply whether at least two even numbers exist. Since adding more even numbers keeps the OR even, the exact subset never matters - only how many evens are available.

## Approach

Count the even values - the reference writes this as `x & 1 ^ 1`, which is 1 for even `x` - and return whether the count is at least 2. Two evens are enough to select, and any selection of two or more elements that includes an odd number has an odd OR.

```text
count = 0
for x in nums:
    if x is even:
        count += 1
return count >= 2
```

If at least two elements are even, select those two: their OR is even, so it has a trailing zero. If fewer than two are even, every selection of at least two elements contains an odd element, whose low bit forces the OR to be odd, so no selection works.

## Complexity

- **Time:** `O(n)` - one pass.
- **Space:** `O(1)`.

## Edge cases

- Exactly one even: false, since a single element is not a valid selection.
- All odd: false.
- All even: true.
- Duplicate values count separately, as they are separate elements.
- The array always has at least two elements, so two evens can always both be selected.
- `n == 2`: true exactly when both numbers are even.
