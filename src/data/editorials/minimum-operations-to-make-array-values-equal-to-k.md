Values can only be lowered, and one operation picks a valid `h` - an integer where everything strictly above `h` is identical - and sets all values above `h` to `h`. Make every element equal `k`, or report `-1`. Simulating choices is unnecessary once you see what a single operation can actually accomplish.

## The key observation

Validity forces an operation to wipe out the current maximum distinct value: all larger values are already equal, so they all collapse to `h`. No smaller distinct value can disappear while a larger one exists. Hence each distinct value above `k` needs exactly one operation, and one is enough: process the distinct values from largest to smallest, using the next distinct value (or `k`) as `h`.

## Approach

- If any element is below `k`, return `-1` - values never increase.
- Otherwise count the distinct values greater than `k`. The reference inserts `k` into a set with all elements and returns `size - 1` (the Python variant expresses the same count as `len(s) - int(k == min)`).

```text
s = {k}
for x in nums:
    if x < k:
        return -1
    s.add(x)
return s.size - 1
```

For the lower bound, take a distinct value `v > k`. It stays present until an operation targets it, and because only the maximum can be removed, at least one operation is charged to each distinct value above `k`. For the upper bound, the descending construction uses exactly that many operations, and each has a valid `h`: at that moment all values above `h` are the single current maximum. The array ends at `k` everywhere. If some element starts below `k`, no sequence of decreases can ever bring it up, so `-1` is correct.

## Complexity

- **Time:** `O(n)` - one pass to fill the set.
- **Space:** `O(n)` for the set of distinct values.

## Edge cases

- Any `nums[i] < k`: `-1`, even if other elements already equal `k`.
- All elements equal `k`: `0` operations.
- Duplicates: counted once.
- `k` smaller than every value: one operation per distinct value.
- Values equal to `k` are in the set already and are not counted.
