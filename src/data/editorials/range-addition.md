You start with an array of `length` zeros and apply updates `[l, r, inc]`, each adding `inc` to every index in `[l, r]`, and must return the final array. With `length` up to $10^5$ and up to $10^4$ updates, applying each update element by element is up to $10^9$ writes - far too slow. The constraint that matters is that updates are ranges and only the final array is requested, not the intermediate states, so there is no reason to materialize each update.

## The key observation

Track the difference array `d`, where `d[0] = arr[0]` and `d[i] = arr[i] - arr[i-1]`. Adding `inc` to `arr[l..r]` changes only two entries of `d`: `d[l] += inc`, and `d[r+1] -= inc` when `r + 1` is in bounds. The final array is the prefix sum of `d`, so every update costs O(1) and a single prefix pass reconstructs the answer.

## Approach

- Allocate `d` of size `length`, all zeros.
- For each `[l, r, inc]`: `d[l] += inc`; if `r + 1 < length`, `d[r + 1] -= inc`.
- Turn `d` into its own prefix sums in place (`d[i] += d[i-1]` for `i` from 1) and return it - the reference reuses the difference array as the output.

```text
d = [0] * length
for [l, r, inc] in updates:
    d[l] += inc
    if r + 1 < length: d[r + 1] -= inc
for i in 1..length-1:
    d[i] += d[i - 1]
return d
```

After processing any set of updates, `d[i]` equals the sum of `inc` over updates starting at `i` minus the sum over updates ending at `i - 1` (with `d[0]` holding only the starting term). The prefix sum at index `i` is therefore the sum over updates with `l <= i` minus those with `r < i`, which is exactly the sum of `inc` over updates covering `i`. By induction over the updates, the prefix array is the correctly modified array. The guard on `r + 1` matters because an update ending at the last index has no "after" position to cancel.

## Complexity

- **Time:** `O(length + updates)` - constant work per update plus one prefix pass.
- **Space:** `O(length)` - the output array doubles as the difference array.

## Edge cases

- No updates: the result is all zeros, the prefix sums of zeros.
- An update covering the whole array: only `d[0]` changes, since `r + 1 == length` is out of bounds.
- Any update with `r == length - 1`: the guard prevents writing past the end.
- Negative `inc`: differences go negative and the prefix sums still reconstruct correctly.
- Overlapping updates: their contributions add in `d` and combine correctly under the prefix sum.
- `length = 1`: a single cell, which every update touches.
