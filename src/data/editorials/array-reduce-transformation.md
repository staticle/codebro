Given `nums`, a reducer `fn` and an initial value `init`, fold the array left to right: `val = init`, then `val = fn(val, nums[i])` for every element, returning the final `val`. An empty array must return `init`. The traps are seeding the fold with `nums[0]` - wrong when `init` is given - and folding from the right, which changes the result whenever `fn` is not commutative.

## Approach

The reference is a three-line loop:

- `acc = init`.
- For each `x` of `nums` in order, `acc = fn(acc, x)`.
- Return `acc`.

```text
reduce(nums, fn, init):
    acc = init
    for x in nums:
        acc = fn(acc, x)
    return acc
```

The current accumulator is always the first argument and the current element the second, so the fold is left-associative - exactly the order in the statement.

Invariant: after processing the first `k` elements, `acc` equals `fn(...fn(fn(init, nums[0]), nums[1])..., nums[k-1])`, the left fold of that prefix. The base case `k = 0` is `acc = init`, and each iteration applies `fn` once more, preserving it. Because `acc` is reassigned rather than mutated, `fn` always receives exactly the fold so far before it is replaced. At `k = nums.length` the accumulator is the required result; when `nums` is empty the loop body never runs and `init` is returned.

## Complexity

- **Time:** `O(n)` calls to `fn`, where `n = nums.length` (plus whatever `fn` itself costs).
- **Space:** `O(1)` extra - one accumulator.

## Edge cases

- `nums = []`: returns `init`, even if `fn` would ignore it.
- Non-zero `init`: the fold starts there, not at `nums[0]`.
- Non-commutative `fn` (e.g. subtraction): order matters; the left fold is the specified order.
- `init` can be any number, including negative values.
- `fn` may return a different value than the elements suggest (the TypeScript signature restricts it to numbers here).
