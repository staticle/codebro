You may delete either two or three equal elements at a time. Return the minimum number of operations that empty the array, or `-1` if impossible. Only the frequency of each value matters, and the array can be long (10^5). The naive traps are a greedy "remove triples first" - which fails on a frequency of 4, where `4 % 3 == 1` but two pairs work - and forgetting that a value appearing once can never be removed, since no operation touches a single copy.

## The key observation

Groups of equal values are independent: an operation never mixes different values, so the total is the sum of the per-value minima. For a frequency `c`:

- `c = 1` is impossible: every operation removes 2 or 3 copies of one value.
- Every `c >= 2` is possible, because 2 and 3 generate all integers at least 2 (`c = 2a + 3b`).
- The minimum number of operations for one value is `ceil(c / 3)`: each operation removes at most three, and that bound is attained.

## Approach

Count frequencies with a hash map. For each frequency, return `-1` immediately if it is 1; otherwise add `(c + 2) // 3` (integer ceiling of `c / 3`).

```text
count = frequency map of nums
ans = 0
for c in count.values():
    if c == 1: return -1
    ans += (c + 2) // 3
return ans
```

The construction behind the ceiling: if `c = 3q` use `q` triples; if `c = 3q + 1` (with `c >= 4`) use `q - 1` triples and two pairs; if `c = 3q + 2` use `q` triples and one pair.

## Correctness

Lower bound: every operation removes at most three copies of a given value, so at least `ceil(c / 3)` operations are needed for frequency `c`, and the total is at least the sum of these ceilings.

Upper bound: the case analysis above empties each group in exactly `ceil(c / 3)` operations for every `c >= 2`, so the sum is achievable. A frequency of 1 has no achievable schedule at all, which is why `-1` is returned. Since groups never interact, summing the independent minima gives the global minimum.

## Complexity

- **Time:** `O(n)` - one pass to count, one pass over the distinct values.
- **Space:** `O(n)` for the frequency map.

## Edge cases

- Any value appearing exactly once: `-1`, even if everything else is removable.
- `c = 2`: one pair operation.
- `c = 4`: two pair operations, not one triple plus a leftover.
- All elements equal: the answer is `ceil(n / 3)`.
- Values are irrelevant beyond equality, so duplicates at any positions behave the same.
