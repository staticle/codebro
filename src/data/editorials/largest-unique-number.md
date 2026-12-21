Return the largest value that appears exactly once in `nums`, or `-1` if every value repeats. The array has at most 2000 entries, but every value lies in `0..1000`: the value range is smaller than the array, so counting occurrences beats sorting and beats any per-value rescan.

## Approach

- Count occurrences. The Python reference uses `Counter`; the Java reference uses an array of size 1001 because the value bound is known.
- Walk values from the largest possible (`1000`) down to `0` and return the first with count 1.
- If the walk finishes, return `-1`.
- Python expresses the same scan as `max` over items whose count is 1, with `default=-1`.

```text
cnt = array of 1001 zeros
for x in nums: cnt[x] += 1
for x from 1000 down to 0:
    if cnt[x] == 1: return x
return -1
```

`cnt[x]` is exactly the number of occurrences of `x`, so the values with `cnt[x] == 1` are precisely the values occurring once. Scanning descending order makes the first candidate the largest one. Returning `-1` when no candidate exists matches the specification. For `[5,7,3,9,4,9,8,3,1]` the repeated values are 9 and 3, so the scan skips both and stops at 8. A sort-based solution is also correct, but it is `O(n log n)` and needs an adjacent-duplicate pass with care around equal neighbors; counting is linear in the bounded range.

## Complexity

- **Time:** `O(n + V)` with `V = 1001` - one count pass plus one bounded scan (`O(n)` with a hash map).
- **Space:** `O(V)` for the counts.

## Edge cases

- Single element: returned as-is.
- All values repeated: `-1`.
- Value `0`: valid and counted like any other.
- All distinct: the maximum element wins.
- The maximum value repeated: skipped because its count exceeds 1.
- Empty input cannot occur (`n >= 1`).
