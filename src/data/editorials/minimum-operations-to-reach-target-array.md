One operation picks a value `x` and simultaneously rewrites every maximal contiguous segment of `nums` equal to `x` to the corresponding `target` values. The goal is the fewest operations to make `nums` equal to `target`. With `n` up to 10^5, simulating orders of `x` choices is hopeless - the answer has to be a countable property of the two arrays.

## The key observation

An operation on `x` touches only positions currently holding `x`, and it writes each touched position to that position's own target value. So an operation can never corrupt anything: positions that are already correct get rewritten to the same value they hold, and nothing ever moves a position off its target once written. The only question is which values must be operated on at all.

## Approach

A position `i` with `nums[i] != target[i]` is stuck at its current value until some operation on that exact value runs - operations on any other value never touch it. So every distinct mismatched value needs its own operation, and one operation per distinct mismatched value suffices. Count the set of mismatched source values.

```text
mismatched = set()
for i in 0..n-1:
    if nums[i] != target[i]:
        mismatched.add(nums[i])
return len(mismatched)
```

Lower bound: take any mismatched position with `nums[i] = x`. Only an operation on `x` can change it, and until that operation runs the position still holds `x != target[i]`. Distinct mismatched values are therefore distinct required operations, so at least `|S|` operations are needed. Upper bound: run one operation for each `x` in `S`, in any order. When the operation on `x` runs, a position whose value is `x` is guaranteed to still hold `x`, because no other operation touches positions of other values; every mismatched position of value `x` is thus written its target at that moment. Positions that matched from the start are rewritten to the value they already hold, which changes nothing. After the pass, every position holds its target, so `|S|` suffices - and order never matters.

## Complexity

- **Time:** `O(n)` - one pass building the set.
- **Space:** `O(n)` for the set of mismatched values.

## Edge cases

- Arrays already equal: no mismatches, answer 0.
- Every position mismatched with distinct values: answer `n`.
- A target value that coincides with another mismatched source value: harmless - each operation writes every touched position its own target, so the fix is idempotent.
- Matched positions that share a value with a mismatched one: they get rewritten to their existing value, unchanged.
- Values from 1 to 10^5: only equality is used, never arithmetic.
- Segments merging or splitting between operations: irrelevant, the per-position argument never looks at segmentation.
