Both an index window and a value window must hold: find `i != j` with `|i - j| <= indexDiff` and `|nums[i] - nums[j]| <= valueDiff`. Checking all pairs costs `O(n * indexDiff)`, too slow at `10^5`. The key is to keep only the values inside the index window, in sorted order, and ask a neighbour question: for a new value `x`, the closest value at or above `x - valueDiff` is the only candidate that can still fail - if even it is above `x + valueDiff`, nothing in the window matches.

## Approach

Maintain a sorted structure `s` holding the values of the last `indexDiff` indices. For each index `i` with value `x`:

- Let `low = x - valueDiff` and `high = x + valueDiff`.
- Binary-search the first element `>= low`. If it exists and is `<= high`, return `true`.
- Insert `x`.
- If `i >= indexDiff`, remove `nums[i - indexDiff]` so the structure keeps exactly `indexDiff` values.

After each step `s` contains indices `i - indexDiff + 1 .. i`, which is the correct sliding window for the next iteration.

```text
s = sorted structure
for i, x in enumerate(nums):
    pos = lower_bound(s, x - valueDiff)
    if pos < len(s) and s[pos] <= x + valueDiff:
        return true
    s.insert(x)
    if i >= indexDiff:
        s.remove(nums[i - indexDiff])
return false
```

If a valid pair exists, take the later index `i`. The earlier value is in `s` and lies in `[low, high]`, so the first element `>= low` is at most it and hence at most `high` - the search cannot miss the pair. Conversely, any element found this way is in the index window and within `valueDiff` of `x`, so it is a genuine pair. Hence the result is exact.

## Complexity

- **Time:** `O(n log indexDiff)` with a balanced ordered set (the C++ reference uses `std::set`). The Python reference uses a sorted list, where search is `O(log)` but insertion shifts up to `indexDiff` elements.
- **Space:** `O(indexDiff)` for the window.

## Edge cases

- `valueDiff = 0`: the check becomes an exact duplicate search inside the window.
- `indexDiff = 1`: only adjacent indices are compared.
- Negative values: ordering works unchanged (bucket-based variants must handle them, this one does not care).
- `indexDiff >= n - 1`: the window grows to the whole array.
- Values near the 32-bit limits: subtraction can overflow a 32-bit int, so the references use wider arithmetic.
