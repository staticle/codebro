For every non-empty subset (group) of heroes, its power is `max^2 * min`, and the task is the sum of powers over all `2^n - 1` groups, modulo `10^9 + 7`. With `n = 10^5`, enumerating groups is hopeless, and grouping by maximum alone misses that the multiplier `min` changes per group. Sorting first is what makes the structure visible.

## The key observation

Sort ascending. Every group has a unique minimum, so attribute the group to that minimum `x`. All other members come from elements larger than `x` - or equal, but later in the sorted order; the sweep treats occurrences as distinct indices, which is exactly right. If `p` is the sum of `max(T)^2` over non-empty subsets `T` of the already processed (larger) elements, then groups with minimum `x` contribute `x * x^2` for the singleton plus `x * p` for each `{x} ∪ T`.

## Approach

- Sort `nums` ascending and walk from the largest element down.
- Maintain `p = Σ max(T)^2` over non-empty subsets of the elements already seen.
- For `x`: add `x^3 + x * p` to the answer, then update `p = 2p + x^2`.
- Reduce modulo `10^9 + 7` after every multiplication.

```text
mod = 10^9 + 7
sort nums ascending
ans = 0
p = 0
for x in nums from largest to smallest:
    ans = (ans + x^2 * x + x * p) mod mod
    p = (2 * p + x^2) mod mod
return ans
```

Invariant: at the start of an iteration, `p = Σ max(T)^2` over all non-empty `T` drawn from the processed elements. The groups whose minimum is `x` are exactly `{x}` and `{x} ∪ T`; their total power is `x^3 + x·p`, so `ans` accumulates each group exactly once, at the moment its minimum is processed. For the update, the non-empty subsets of `processed ∪ {x}` are the old ones (sum `p`), the sets `{x} ∪ T` with `T` non-empty (max is `max(T)`, sum `p`), and `{x}` (`x^2`); hence `p' = 2p + x^2`. After the last iteration every group has been counted.

## Complexity

- **Time:** `O(n log n)` - the sort dominates; the sweep is `O(n)`.
- **Space:** `O(1)` auxiliary beyond the input.

## Edge cases

- `[2,1,4]` gives `141`.
- `[1,1,1]`: seven groups, each power 1, total `7` - duplicates work because each occurrence is its own index.
- Single hero `[5]`: `125`.
- Intermediate products reach `10^18` before reduction: they fit a signed 64-bit integer but not 32-bit, and JavaScript needs `BigInt`.
- Reduce `x` modulo the modulus before squaring where the language does not already do so.
