Count subarrays `capacity[l..r]` of length at least `3` whose first and last elements are each equal to the sum of the elements strictly between them. With `n <= 10^5` and values up to `10^9` in magnitude, checking every pair is `O(n^2)` - too slow - and interior sums must not be recomputed by rescanning. The other trap is pairing candidates without prefix sums: the interior condition mixes a range sum with two endpoint values, so a hash table needs a key that encodes both.

## The key observation

With prefix sums `s[i] = capacity[0] + ... + capacity[i-1]` and `s[0] = 0`, the interior sum is `s[r] - s[l+1]`. Stability is therefore two independent equations: `capacity[r] == capacity[l]` and `s[r] == capacity[l] + s[l+1]`. The second depends only on `l`, so each left border can be registered under a single key and any right border can test it in `O(1)`.

## Approach

The reference solution sweeps right endpoints and counts matches with a hash map:

1. Build prefix sums `s`.
2. For each `r` from `2` to `n - 1`: first register the left border `l = r - 2` under the key `(capacity[l], capacity[l] + s[l+1])`, then add `cnt[(capacity[r], s[r])]` to the answer.
3. Return the accumulated count.

```text
s = prefix sums, s[0] = 0
cnt = empty map
ans = 0
for r in 2..n-1:
    l = r - 2
    cnt[(capacity[l], capacity[l] + s[l + 1])] += 1
    ans += cnt.get((capacity[r], s[r]), 0)
return ans
```

Correctness: registering `l = r - 2` before matching `r` guarantees every registered pair satisfies `l <= r - 2`, i.e. length at least `3`, and each pair `(l, r)` is tested exactly once - at its own `r`, after `l` was registered. A match of `(capacity[r], s[r])` against a left key `(capacity[l], capacity[l] + s[l+1])` asserts precisely `capacity[r] == capacity[l]` and `s[r] - s[l+1] == capacity[l]`, which are the two stability equations, so every counted pair is stable and every stable pair is counted. Keys are pairs of integers, so negative values and large sums need no special handling beyond a 64-bit sum type.

## Complexity

- **Time:** `O(n)` expected - one hash insert and one lookup per index.
- **Space:** `O(n)` for the map, at most one entry per left border.

## Edge cases

- Length exactly `3`: the earliest legal pairs, handled by the `l = r - 2` registration.
- All zeros: every triple qualifies, e.g. `[0,0,0]` counts once.
- Negative values: prefix sums decrease; equations are sign-agnostic.
- No stable pair: answer `0`, e.g. `[1,2,3,4,5]`.
- Sums reach `10^14`; use 64-bit integers or a language with arbitrary precision.
