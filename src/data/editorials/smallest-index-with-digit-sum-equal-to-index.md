Return the smallest index `i` such that the digit sum of `nums[i]` equals `i`, or `-1`. The array has at most 100 entries and values at most 1000, so at most four digits each; there is no clever optimization to find. The naive trap is not the cost but the details: returning any matching index instead of the first, or forgetting `0` - the digit sum of `0` is `0`, so `nums[0] = 0` must return `0`.

## Approach

Scan left to right and stop at the first match. For each entry, strip digits with `% 10` and `/ 10` until the value is exhausted. Because indices are visited in increasing order, the first success is by construction the smallest.

```text
for i in 0 .. n-1:
    s = 0
    x = nums[i]
    while x > 0:
        s += x % 10
        x = x / 10
    if s == i:
        return i
return -1
```

The loop invariant is: every index below `i` has been tested and failed. When the function returns `i`, the digit sum equals `i`, so it is valid, and no smaller index can be valid. If the loop finishes, all indices failed and `-1` is correct. The digit-sum loop is correct by the decimal representation: each iteration removes the least significant digit and adds it, and a value of `0` has sum `0` by convention. Some references consume `nums[i]` in place while summing; that is harmless here because each entry is read exactly once, but it is worth knowing.

## Complexity

- **Time:** `O(n * d)` where `d <= 4` is the number of digits, i.e. `O(n)`.
- **Space:** `O(1)`.

## Edge cases

- No match: `-1`.
- `nums[0] = 0`: returns 0.
- `nums[0] = 5`: digit sum 5 is not 0, so it does not match.
- `1000`: digit sum 1.
- Several matching indices: the first one wins.
- Single-element array: either 0 or `-1`.
