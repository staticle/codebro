Same task as the easy version, but the word can have up to 10^6 characters. After `t` seconds the surviving suffix must equal the matching prefix, so we need to test `word[t*k:] == word[:n - t*k]` for `t = 1, 2, ...`. The comparisons themselves are now the problem: with `k = 1` the total character work is `1 + 2 + ... + n`, about 5 * 10^11 for the maximum length. The fix is to compare substrings in `O(1)` with a rolling hash.

## Approach

Build a polynomial hash of `word`: `h[i] = h[i-1] * B + s[i-1] mod M` and powers `p[i] = B^i mod M` (the reference uses `B = 13331`, `M = 998244353`). A substring `[l, r]`, 1-indexed inclusive, hashes to `h[r] - h[l-1] * p[r-l+1]` mod `M`. Then run the same loop as before: for `i = k, 2k, ...` while `i < n`, if the hash of `[1, n-i]` equals the hash of `[i+1, n]`, return `i // k`; otherwise return `ceil(n/k)`.

```text
h[0] = 0; p[0] = 1
for i in 1 .. n:
    h[i] = (h[i-1] * B + s[i-1]) mod M
    p[i] = (p[i-1] * B) mod M
query(l, r):
    return (h[r] - h[l-1] * p[r-l+1]) mod M
for i = k, 2k, ... while i < n:
    if query(1, n-i) == query(i+1, n):
        return i // k
return (n + k - 1) // k
```

Why the substring condition is right: after `t` seconds exactly `t*k` characters have been removed and replaced; the untouched suffix `word[t*k:]` must match the original prefix of the same length, and the appended characters can be chosen to complete the word. If `t*k >= n`, the entire word is replaceable, hence the `ceil(n/k)` fallback. The hash is what makes each check constant time: equal substrings always produce equal hashes, so no valid `t` is missed. Unequal substrings collide with probability about `length / M` per comparison, which is negligible in practice but is the one probabilistic step - a second modulus, or comparing the substrings directly once a hit is found, removes even that.

## Complexity

- **Time:** `O(n)` - linear hashing plus at most `n/k` constant-time queries.
- **Space:** `O(n)` for the hash and power arrays.

## Edge cases

- `k = n`: the loop is empty, answer 1.
- `k = 1` and the word has a long border: the first border position wins, otherwise `n`.
- Highly repetitive word, e.g. all `'a'`: answer 1.
- `n = 1`: answer 1.
- Hash collision: verify a reported match by direct comparison if absolute certainty is required.
