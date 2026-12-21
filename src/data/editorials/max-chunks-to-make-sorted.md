We must split a permutation of `0..n-1` into the largest number of chunks such that sorting each chunk and concatenating gives `[0,1,...,n-1]`. Because the array is a permutation of exactly `0..n-1`, the constraint that matters is much sharper than in the duplicate version: a cut after index `i` is valid only when the prefix contains exactly the values `0..i`. The naive trap is to cut whenever the prefix happens to be increasing, which misses that a large value early on must stay glued to the small value that belongs before it.

## The key observation

For a prefix `arr[0..i]`, if every element is at most `i`, then - since there are `i+1` distinct elements in `0..i` - the prefix is exactly the set `{0,...,i}`. Conversely, if some element exceeds `i`, that value belongs after the cut and the cut is invalid. So the condition reduces to `max(arr[0..i]) == i`, and because the maximum can never be below `i` once all smaller values are accounted for, checking equality is enough.

## Approach

- Keep a running maximum `mx`, initially 0 (or -1 in languages that index from nothing).
- Scan the array with index `i`, updating `mx = max(mx, arr[i])`.
- Whenever `mx == i`, the prefix is a closed set, so close a chunk and increment the answer.
- Return the count.

```text
mx = 0
ans = 0
for i in 0..n-1:
    mx = max(mx, arr[i])
    if mx == i:
        ans += 1
return ans
```

Invariant: after index `i` with `mx == i`, all values seen lie in `0..i` and all of them occur, so no later chunk can need any of them and no earlier chunk can need a later value. Cutting is therefore safe. Conversely, if `mx > i`, the value `mx` appears before index `i` while some value in `0..i` appears later, so any cut in between would place a smaller value after a larger one - the concatenation could not be sorted. Hence the cuts made are exactly the valid ones, and cutting at every valid boundary is plainly maximal.

## Complexity

- **Time:** `O(n)` - one pass.
- **Space:** `O(1)` - just the maximum and the counter.

## Edge cases

- `[0]`: `mx == 0 == i`, one chunk.
- `[4,3,2,1,0]`: `mx` only reaches 4 at the last index, one chunk.
- `[1,0,2,3,4]`: cuts after index 1 (max 1), then 2, 3, 4 - four chunks.
- Already sorted: every index satisfies `mx == i`, giving `n` chunks.
- The permutation guarantee is essential: with duplicates or values outside `0..n-1` the equality test would need the sorted-prefix comparison used by the harder variant.
