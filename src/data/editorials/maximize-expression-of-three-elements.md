Pick three elements at distinct indices from `nums` and maximize `a + b - c`. Sorting and slicing would work for `n <= 100`, but the reference does it in a single pass keeping just three running values; the trap is assuming the subtracted minimum is always disjoint from the two chosen addends, and mishandling duplicates when the two largest values are equal.

## Approach

Track `a` and `b` as the two largest values seen so far (with multiplicity) and `c` as the smallest. For each `x`: if `x < c`, it becomes the new minimum; then if `x >= a` it displaces `a` and pushes the old `a` down to `b`, else if `x > b` it becomes the new second largest. The `>=` in the first test is what lets equal maxima occupy both `a` and `b`, so two distinct indices can supply the same value.

```text
a = b = -infinity
c = +infinity
for x in nums:
    if x < c: c = x
    if x >= a:
        a, b = x, a
    elif x > b:
        b = x
return a + b - c
```

The invariant: after processing any prefix, `a >= b` are the two largest values of the prefix counted with multiplicity, and `c` is its minimum. Because the expression only cares about the multiset of the three chosen values and `a + b` is maximized by the top two while `-c` is maximized by the minimum, the final triple is optimal; distinctness of indices is guaranteed since `a` and `b` come from two different positions even when their values coincide.

## Complexity

- **Time:** `O(n)` - one pass, constant work per element.
- **Space:** `O(1)`.

## Edge cases

- All-negative arrays: the "maximum" addends are the least-negative values, e.g. `[-1, -2, -3]` gives `0`.
- Duplicated maxima: `[5, 5, 1]` needs `>=` so both fives are usable, returning `9`.
- The minimum is also among the chosen values when `n = 3`, e.g. all-equal arrays return that value.
- `n = 3` exactly: the answer is forced to be the sum minus the minimum of all three.
- Values at the `+/-100` bounds keep every intermediate inside a 32-bit int.