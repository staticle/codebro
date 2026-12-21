Every value in `nums` appears exactly twice except one, which appears once; find it in linear time and constant extra space. The space bound rules out the obvious counting approaches: a frequency hash map or a set that toggles membership needs $O(n)$ memory, and sorting first is $O(n \log n)$ time. The reference solution is a single fold with one bitwise operator.

## The key observation

XOR has three properties that matter here:

- `x ^ x = 0` - a value cancels itself.
- `x ^ 0 = x` - zero is the identity.
- XOR is commutative and associative, so the order of operations does not matter.

XOR every number together. Each pair cancels regardless of where the two copies sit, and only the unpaired value survives. This is more robust than arithmetic tricks such as `2 * sum(set) - sum(nums)`, which need extra memory for the set and can overflow for large values.

## Approach

```text
ans = 0
for v in nums:
    ans = ans ^ v
return ans
```

Concretely, `[4,1,2,1,2]` folds as `0 ^ 4 ^ 1 ^ 2 ^ 1 ^ 2`. Reordering the terms to `4 ^ (1 ^ 1) ^ (2 ^ 2)` is legal by commutativity and associativity, and the two pairs vanish, leaving `4`.

## Complexity

- **Time:** $O(n)$ - one pass, one XOR per element.
- **Space:** $O(1)$ - a single accumulator, independent of the input size.

## Edge cases

- `nums = [1]`: the loop runs once and `0 ^ 1 = 1`.
- Negative numbers: XOR operates on the two's-complement bit pattern; identical values cancel bit for bit, so negatives behave exactly like positives and the result is correct.
- Zero values: a pair of zeros contributes nothing, and a lone `0` correctly returns `0`.
- Order and length do not affect the result - the property only relies on pairs cancelling.
- The same argument works for any element appearing an even number of times, not just twice.
