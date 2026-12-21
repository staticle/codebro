Find the minimum length of a subarray of `nums` that is not identical to any other subarray. With `n` up to `10^5`, testing every length independently is too slow, and the predicate "some window of this length is unique" is not obviously monotone - so the reference first establishes monotonicity, then binary-searches the length, fingerprinting windows with a rolling polynomial hash.

## The key observation

Let `P(L)` be "some window of length `L` appears exactly once". `P` is monotone. If `w` is the unique window of length `L` at position `i`, extend it by one element: right when `i <= n - L - 1`, left otherwise. Any duplicate of the extension would contain `w` at a shifted position, contradicting the uniqueness of `w`. So `P(L)` implies `P(L + 1)`, and the first length that works can be found by binary search. `P(n)` is always true, since the whole array is the only subarray of length `n`.

## Approach

For each candidate length, slide a rolling polynomial hash - base 19, mod `10^9 + 7` - over all `n - L + 1` windows, tallying hashes in a map, and report true when any tally equals 1. Binary search `lo = 1`, `hi = n` for the smallest true length. The TypeScript reference does the same binary search with exact fingerprints built from doubling (window names of length `2^k` paired two-by-two), which removes collision risk at the cost of more code.

```text
lo = 1
hi = n
while lo < hi:
    mid = (lo + hi) // 2
    if exists_unique(mid):
        hi = mid
    else:
        lo = mid + 1
return lo

exists_unique(L):
    h = polynomial hash of nums[0..L-1]     # base 19, mod 1e9+7
    counts[h] = 1
    for i in 1 .. n - L:
        h = ((h - base^(L-1) * nums[i-1]) * base + nums[i+L-1]) % mod
        counts[h] += 1
    return any value in counts equals 1
```

Correctness: the hash of a window is a polynomial in its elements, so equal windows have equal hashes and the rolling update - drop the outgoing element's share, shift, add the incoming one - tracks the window exactly. Monotonicity justifies the binary search: the search space is `F...FT...T`, and `exists_unique` identifies the `T` region. Returning `lo` yields the smallest length with a unique window.

## Complexity

- **Time:** `O(n log n)` - `O(log n)` binary-search steps, each an `O(n)` sliding pass.
- **Space:** `O(n)` for the count map.

## Edge cases

- All-equal array: the answer is `n`, since only the whole array is unique.
- A value appearing once makes the answer 1 immediately.
- `L = n` is always unique, bounding the binary search.
- Hash collisions are theoretically possible with a fixed base and modulus; the exact doubling variant eliminates them.