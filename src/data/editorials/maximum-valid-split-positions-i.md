We may delete at most one element from `nums`, and the score of the result is the number of split positions `i` where the gcd of the left part equals the gcd of the right part. We want the maximum score. The traps are to evaluate only the original array, to assume a deletion always helps, or to try to decide which element to delete by a local rule - deleting one element shifts every split position after it, so the whole prefix/suffix structure changes. With `n <= 1000`, the honest enumeration of all `n + 1` candidates is fast enough and exactly what the reference does.

## Approach

Write a helper `calc(arr)` that scores one array:

- Build prefix gcds `pre[i] = gcd(arr[0..i])`.
- Build suffix gcds `suf[i] = gcd(arr[i..m-1])` from the right.
- Count `i` in `0..m-2` with `pre[i] == suf[i+1]`.

Then take the maximum of `calc(nums)` (no deletion) and `calc(nums without i)` for every index `i`.

```text
calc(arr):
    m = len(arr)
    pre[0] = arr[0]
    for i = 1 .. m - 1: pre[i] = gcd(pre[i - 1], arr[i])
    suf[m - 1] = arr[m - 1]
    for i = m - 2 down to 0: suf[i] = gcd(suf[i + 1], arr[i])
    return count of i in 0 .. m - 2 with pre[i] == suf[i + 1]

ans = calc(nums)
for i = 0 .. n - 1:
    ans = max(ans, calc(nums without index i))
return ans
```

`pre[i]` is by construction the gcd of `arr[0..i]` and `suf[i+1]` the gcd of `arr[i+1..m-1]`, so the helper counts exactly the valid split positions of `arr`, and no others. The outer loop visits every array obtainable by removing at most one element - the original plus the `n` single deletions - and returns the largest score among them, so the result is the maximum by definition. Trying all candidates also means no argument about which deletion is best is needed; the structure of gcds after a deletion is not monotone in any useful way.

## Complexity

- **Time:** `O(n^2 log V)` - `n + 1` arrays, each scanned in `O(m)` gcd computations, each gcd `O(log V)` with `V = max(nums)`.
- **Space:** `O(n)` for the prefix and suffix arrays (plus `O(n)` for a candidate copy).

## Edge cases

- `n = 2`: deleting one element leaves length `1`, which has no split positions; the answer is `1` only if the original split is valid (`[2,2]`), else `0` (`[2,4]`).
- All elements equal: every split of the original is valid, score `n - 1`.
- Duplicates: a duplicated value can often be removed without changing any gcd.
- Removing an element can merge two runs with different gcds and reduce the score - that is why the maximum is taken over all candidates instead of always deleting.
- The gcd of a single element is the element itself, so a length-2 array splits validly iff its two elements are equal.
- `nums[i]` up to `10^9`: gcd fits in a 64-bit integer.
