For every index `i`, return the sum of `|i - j|` over all `j` with `arr[j] == arr[i]`. With `n` up to `10^5` the naive double loop is `O(n^2)` - about `10^10` comparisons - and is the trap. Only indices of equal values interact, so group them first: for each value its positions form a sorted list `v[0] < v[1] < ... < v[m-1]`.

## The key observation

Within one group, let `S(i) = sum over j of |v[i] - v[j]|`. Moving from `v[i-1]` to `v[i]` by `delta = v[i] - v[i-1]` increases the distance to each of the `i` elements on the left by `delta`, and decreases the distance to each of the `m - i` elements on the right by `delta`. Hence `S(i) = S(i-1) + (2i - m) * delta`, and the base is `S(0) = sum(v) - m * v[0]`.

## Approach

Build a map from value to the list of its indices (positions arrive in increasing order). For each list, compute the base sum, then sweep `i` from `0` to `m-1` applying the recurrence and writing `S(i)` into `ans[v[i]]`.

```text
groups = map value -> list of indices
ans = [0] * n
for v in groups.values():
    m = len(v)
    val = sum(v) - m * v[0]
    for i in 0..m-1:
        delta = i >= 1 ? v[i] - v[i-1] : 0
        val += (2*i - m) * delta
        ans[v[i]] = val
return ans
```

The recurrence is an exact identity, so by induction on `i` each `val` equals the true sum: the base case is the definition, and each step moves one position right, adjusting left distances up and right distances down by `delta`. Every index belongs to exactly one group, so every output slot is filled exactly once.

## Complexity

- **Time:** `O(n)` expected - grouping is linear with a hash map and each index is visited once in a sweep (the `sum(v)` passes are linear too).
- **Space:** `O(n)` for the groups and the answer.

## Edge cases

- All values distinct: every group has size 1, answer is all zeros.
- A value appearing once always contributes `0`.
- Values up to `10^5` are irrelevant - only positions matter.
- The sums can exceed 32 bits (about `10^10` for `n = 10^5`), so typed languages need 64-bit accumulators.
