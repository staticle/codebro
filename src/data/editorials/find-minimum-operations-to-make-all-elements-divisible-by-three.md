Each operation adds or subtracts 1 from one element; make every element of `nums` divisible by 3. The elements are independent - an operation never touches two of them - so the trap is looking for a clever global strategy when the whole problem factors into `n` one-element problems.

## Approach

For each `x` the cost is `x % 3 == 0 ? 0 : 1`: residue 1 is fixed by subtracting 1, residue 2 by adding 1. Sum the indicator.

```text
ans = 0
for x in nums:
    if x % 3 != 0:
        ans += 1
return ans
```

No element needs two operations: if `x % 3 == 1`, then `x - 1` is divisible by 3; if `x % 3 == 2`, then `x + 1` is. And an element with a nonzero residue cannot be fixed in fewer than one operation, since the only zero-operation option is being divisible already. Residue 1 could also be repaired by adding 2, and residue 2 by subtracting 2, but those cost two operations each, so the single nearest step is always at least as good.

Because operations on different elements don't interact, the minimum for the array is the sum of the minima for the elements: any solution must spend at least the per-element minimum on each element, and spending exactly that is achievable by treating them one at a time. There is no way to make one operation help two elements, so no sharing can beat the sum.

## Complexity

- **Time:** `O(n)` - one pass over the array, constant work per element.
- **Space:** `O(1)` - a single counter.

## Edge cases

- All elements already divisible: 0.
- Residue 2: add 1 (subtracting 2 would cost two operations).
- Single element: 0 or 1.
- Values up to 50: at most one operation each, so the answer is at most `n <= 50`.
- Mixed residues: each contributes independently, so the answer is just how many elements are not divisible by 3.
- The maximum value of 50 is residue 2, which the `x + 1` case covers without ever exceeding any integer range.
