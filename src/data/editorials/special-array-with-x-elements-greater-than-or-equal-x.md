An array is special when some `x` has exactly `x` elements greater than or equal to `x`, and we must return that `x` or `-1`. Two bounds make the search tiny: `x = 0` is impossible because every element is at least 0, so the count is always `n >= 1`; and `x > n` is impossible because no count can exceed `n`. So `x` lies in `[1, n]`, where `n <= 100`. The naive trap is a complicated frequency or sorting scheme; checking each candidate directly is easily fast enough.

## Approach

- For each candidate `x` from `1` to `n`, count how many elements of `nums` are `>= x`.
- If the count equals `x`, return `x` immediately.
- If no candidate matches, return `-1`.

```text
for x in 1 .. len(nums):
    cnt = 0
    for v in nums:
        if v >= x:
            cnt += 1
    if cnt == x:
        return x
return -1
```

Candidates below 1 and above `n` are eliminated by the bounds above, so the loop examines every possible `x`. For each one, the inner loop computes the defining quantity exactly, so a returned `x` is a witness that the array is special. The problem guarantees that a special `x` is unique, so returning the first match is safe; if none matches, no valid `x` exists and `-1` is correct. No sorting or frequency table is needed at this size.

## Complexity

- **Time:** `O(n^2)` - `n` candidates each scanning `n` values.
- **Space:** `O(1)` - two counters.

## Edge cases

- `[0, 0]`: every candidate fails, returning `-1`.
- `[3, 5]`: `x = 2` has count 2.
- `[0, 4, 3, 0, 4]`: `x = 3` has count 3.
- `x` need not appear in `nums`.
- Very large values (up to 1000) simply pass every candidate check.
- A single element: `[5]` gives `x = 1`, while `[0]` gives `-1`.
