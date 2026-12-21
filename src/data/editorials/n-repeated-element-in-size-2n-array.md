An array of length `2n` holds `n + 1` distinct values: `n` of them appear exactly once and one of them appears `n` times. Return that repeated value. The guarantee is the whole problem: there is exactly one duplicate, so the naive traps are either sorting the array or building a full frequency table when the first collision already decides the answer. With `n` up to 5000, an `O(n^2)` pairwise comparison is also out.

## Approach

Walk the array once with a set of values already seen:

- For each value, check membership before inserting.
- If it is already in the set, return it immediately.
- Otherwise insert it and continue.

Because every value except the repeated one is unique, a collision can only be caused by the repeated element, and it happens no later than its second occurrence. The loop is therefore guaranteed to return; the `-1` fallback in the C reference is only there to satisfy the compiler.

```text
seen = empty set
for x in nums:
    if x in seen:
        return x
    seen.add(x)
```

Invariant: at the start of each iteration, `seen` contains exactly the values of the scanned prefix and they are all distinct - had any value repeated earlier, the loop would already have returned. When a value `x` is found in `seen`, some earlier position held the same value, so `x` is a duplicate. Since the repeated element is the only value with more than one occurrence, `x` is exactly the element repeated `n` times. The problem guarantees such an element, so the scan cannot exhaust the array without returning.

## Complexity

- **Time:** `O(n)` - each element is checked and inserted at most once, and set operations are constant expected time.
- **Space:** `O(n)` - the set holds at most `n + 1` distinct values (in practice at most `n` before the answer is found).

## Edge cases

- The two copies are adjacent (`[1,2,3,3]`): collision on the last pair.
- The copies are far apart (`[2,1,2,5,3,2]`): still the first repeat encountered, since nothing else repeats.
- `n = 2`: the smallest input, length 4 with one duplicated pair.
- `nums[i] = 0`: set membership handles it, so no sentinel value is needed.
- The repeated value appears at the very end: the scan returns on the final element.
- Large `n` (5000): one pass and a small set; no quadratic work.
