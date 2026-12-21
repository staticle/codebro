`arr` is a permutation of `1..n`. A pancake flip picks `k` and reverses the prefix `arr[0..k-1]`; return a sequence of `k` values that sorts the array, using at most `10n` flips. The naive trap is flipping blindly or trying to output the sorted array instead of the flips. The reference is selection sort where the only move is a prefix reversal: bring the largest unsorted value to the front, then flip it into place.

## Approach

Process positions from the end: for `i` from `n - 1` down to `1`, the value that belongs at index `i` is `i + 1`.

- Find its current index `j` by scanning left from `i`.
- If `j == i`, it is already in place and nothing is done.
- If `j > 0`, flip at `j + 1` to move the value to the front, and record `j + 1`.
- Flip at `i + 1` to move it from the front to index `i`, and record `i + 1`.

The helper `reverse(arr, j)` swaps inward from both ends of `0..j` inclusive, matching the flip at `k = j + 1`.

```text
n = len(arr)
ans = []
for i in range(n - 1, 0, -1):
    j = i
    while j > 0 and arr[j] != i + 1:
        j -= 1
    if j < i:
        if j > 0:
            ans.append(j + 1)
            reverse(arr, j)
        ans.append(i + 1)
        reverse(arr, i)
return ans
```

Invariant: before handling `i`, positions `i + 1 .. n - 1` already contain their final values `i + 2 .. n`, so the prefix `0..i` is exactly the set `{1, ..., i + 1}`. The scan finds `i + 1` inside that prefix. The first flip (when needed) brings it to index 0 without touching the sorted suffix; the second flip reverses `0..i` and lands it at index `i`. Afterwards the invariant holds for `i - 1`. When `i = 1` the remaining prefix is two elements with `2` placed at index 1, which forces `1` to index 0, so the array is sorted. Each flip is legal (`k <= n`), and there are at most two per `i`, so at most `2(n - 1) <= 10n` flips.

## Complexity

- **Time:** `O(n^2)` - `n` rounds, each with an `O(n)` scan and up to two `O(n)` reversals.
- **Space:** `O(n)` for the returned flip list, `O(1)` extra beyond it.

## Edge cases

- Already sorted (`[1,2,3]`): every value is at its index, so the result is `[]`.
- `n = 1`: the loop never runs, result `[]`.
- Value already at the front (`j == 0`): only the second flip is performed.
- Value already in place (`j == i`): both flips are skipped.
- Reverse-sorted input: still at most two flips per position.
- The judge accepts any valid sequence within the flip budget, so the exact list need not match the example.
