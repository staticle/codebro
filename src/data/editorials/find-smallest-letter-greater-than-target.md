Given a sorted array of lowercase letters and a target letter, return the smallest letter strictly greater than the target, wrapping to the first letter if none exists. The array can hold `10^4` entries with duplicates. A linear scan is the naive trap - correct but `O(n)` - when the sorted order begs for binary search. Even simpler, a right-bisect (upper bound) is exactly this operation.

## Approach

- Find the first index whose letter is strictly greater than the target: `bisect_right(letters, target)`.
- If that index is the length, wrap around with modulo.
- Return `letters[i % len(letters)]`.

The reference is literally that one line: `i = bisect.bisect_right(letters, target); return letters[i % len(letters)]`. Expanding it shows the binary search underneath:

```text
lo = 0; hi = len(letters)
while lo < hi:
    mid = (lo + hi) // 2
    if letters[mid] <= target: lo = mid + 1
    else: hi = mid
return letters[lo % len(letters)]
```

The loop maintains that every index below `lo` holds a letter at most the target and every index from `hi` up holds one strictly greater. On exit `lo == hi` is the first index with a strictly greater letter. Because the array is sorted, those indices form a suffix, so this is the smallest greater letter when it exists. When `lo == len`, no greater letter exists and the problem asks for the first character - which `lo % len == 0` returns. Duplicates are handled because the comparison is `<=`, so the search skips past every copy of the target.

## Complexity

- **Time:** `O(log n)` - the search interval halves each iteration.
- **Space:** `O(1)` extra, besides the input.

## Edge cases

- Target smaller than every letter: returns `letters[0]`.
- Target equal to a letter: skips all its duplicates and returns the next distinct letter.
- Target at or beyond the largest letter: wraps to `letters[0]`.
- Repeated letters such as `["x", "x", "y", "y"]`: the strict comparison handles them.
- The constraints promise at least two distinct characters, but the algorithm does not rely on it.
