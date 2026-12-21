A sorted array contains exactly one integer that occurs more than 25% of the time; return it. With `n <= 10^4` a straightforward count would pass, but the sortedness makes the job much easier, and the naive trap is ignoring it - building a frequency map, or binary-searching occurrences without exploiting the 25% guarantee. The key observation is a positional one: if a value occupies more than a quarter of the array, then some occurrence of it is exactly `floor(n/4)` positions after another occurrence.

## The key observation

Let `x` occur `c > n/4` times and let `f` be its first index. Because the array is sorted, its occurrences are the contiguous block `[f, f + c - 1]`. Since `c >= floor(n/4) + 1`, the index `f + floor(n/4)` is still inside that block, so `arr[f] == arr[f + floor(n/4)]`.

Conversely, if `arr[i] == arr[i + floor(n/4)]` for some `i`, that value occurs at least `floor(n/4) + 1` times, which is more than 25% of the array. Since the problem guarantees only one value exceeds 25%, any such match identifies the answer.

## Approach

1. Set `step = n >> 2`, the integer quarter of the length.
2. Scan `i` from `0` upward, comparing `arr[i]` with `arr[i + step]`.
3. Return `arr[i]` at the first index where the two are equal.

```text
step = n >> 2
i = 0
while true:
    if arr[i] == arr[i + step]:
        return arr[i]
    i += 1
```

The scan must succeed: the special value's first occurrence `f` satisfies `arr[f] == arr[f + step]`, so some index matches, and the loop returns before running past the end. Any earlier match would also be a valid answer by the converse argument, and uniqueness means it is the same value. The array being sorted is what makes the occurrences of a value contiguous, which is what places `f + step` inside the block; without sortedness the positional trick would fail.

## Complexity

- **Time:** `O(n)` in the worst case - one comparison per index, and the answer's first occurrence could be near the end.
- **Space:** `O(1)` - only the index and the step are stored.

## Edge cases

- `n = 1`: `step = 0`, and `arr[0] == arr[0]` returns the only element.
- `n = 2` or `n = 3`: `step = 0`; valid inputs under the "exactly one value above 25%" promise are effectively uniform, and the first element is returned.
- `n = 4`: `step = 1`, so a value occurring at least twice is found by an adjacent pair.
- The special value at the start: the match at its first index is found immediately.
- The special value at the end: earlier indices are checked first, but only the special value can produce a match, so the scan still returns it at its first occurrence.
- Repeated values that are not special cannot produce a match, since a match itself implies more than 25% frequency.
- Values may be `0`, so the answer cannot be signalled by a sentinel - the loop returns the value itself.
