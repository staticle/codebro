The hash of a length-`k` window is `val(s[0]) * p^0 + val(s[1]) * p^1 + ... + val(s[k-1]) * p^(k-1)` modulo `m`, with `val('a') = 1`. We need the first (leftmost) window of `s` whose hash equals `hashValue`. With `n` up to `2 * 10^4`, recomputing the hash for every window is `O(nk)` - the naive trap. The polynomial form lets a window's hash be updated from its neighbour in `O(1)`.

## The key observation

Let `H(i)` be the hash of `s[i:i+k]`. Then `H(i) = (H(i+1) - val(s[i+k]) * p^(k-1)) * p + val(s[i])`. Removing the rightmost character (the one carrying the highest power), multiplying by `p` shifts every remaining exponent down by one, and adding the new leftmost character at `p^0` completes the window. Everything is done modulo `m`, so the running value stays bounded.

## Approach

The reference computes the hash of the last window first, by Horner's rule from the right: start `h = 0`, `p = 1`, and for `i` from `n - 1` down to `n - k`, do `h = (h * power + val(s[i])) % modulo`, multiplying `p` by `power` after each step except the last. Iterating right to left puts the leftmost character at exponent zero, matching the definition, and leaves `p = power^(k-1)`. Then set `j = n - k` and slide left: for `i` from `n - k - 1` down to `0`, compute `pre = val(s[i+k])`, `cur = val(s[i])`, update `h = ((h - pre * p) * power + cur) % modulo`, and if `h == hashValue`, set `j = i`. Return `s[j:j+k]`.

```text
h = 0; p = 1
for i = n-1 down to n-k:
    h = (h * power + val(s[i])) % modulo
    if i != n-k: p = p * power % modulo
j = n-k
for i = n-k-1 down to 0:
    h = ((h - val(s[i+k]) * p) * power + val(s[i])) % modulo
    if h == hashValue: j = i
return s[j:j+k]
```

The invariant is that before the slide checks window `i`, `h == H(i+1)` modulo `m`; the update is exactly the identity above, so afterwards `h == H(i)`. Because the slide runs right to left and overwrites `j` at every match, `j` ends as the smallest matching start index. Initializing `j = n - k` covers the last window, whose hash is never rechecked; if only it matches, `j` stays correct, and the tests guarantee a match exists somewhere.

## Complexity

- **Time:** `O(n)` - one hash computation of length `k` and `n - k` constant-time slides.
- **Space:** `O(1)` auxiliary (the returned substring is `O(k)`).

## Edge cases

- `k = n`: the slide loop does not run and `j = 0` returns the whole string.
- `k = 1`: every single character is a window; `p` is `power^0 = 1`.
- Repeated hashes such as `"fbx"` and `"bxz"`: the leftmost match wins, which is why `j` is overwritten while scanning right to left.
- `power = 1` or `modulo = 1`: the arithmetic still works; with `modulo = 1` the hash is always zero.
- Negative intermediate values: Python's `%` returns a non-negative residue, and the Rust reference explicitly adds `modulo` before reducing.
