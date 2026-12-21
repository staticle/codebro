`perm` is a permutation of $1..n$ with $n$ odd, and `encoded[i] = perm[i] XOR perm[i+1]`. Recover `perm`. The naive traps are brute-forcing the permutation, or trying to guess `perm[0]` directly - but the recurrence runs both ways, and the parity of $n$ is exactly what makes one anchor element computable.

## The key observation

XOR is its own inverse, so `perm[i] = encoded[i] XOR perm[i+1]`: knowing the last element determines the whole array by walking backwards. To get the last element, compare two XORs: the XOR of all values $1..n$, call it $T$, and the XOR of the even-indexed entries of `encoded`. Since $n$ is odd, $n-1$ is even, and the even indices pair up `(0,1), (2,3), ..., (n-3, n-2)` - every position except the last. Their XOR is therefore $T \oplus perm[n-1]$, giving `perm[n-1] = T XOR (even-index XOR)`.

## Approach

- Let `n = len(encoded) + 1`.
- Compute `a`, the XOR of `encoded[i]` for all even `i`.
- Compute `b`, the XOR of the integers 1 through `n`.
- Set `perm[n-1] = a XOR b`.
- For `i` from `n-2` down to 0, set `perm[i] = encoded[i] XOR perm[i+1]`.
- Return `perm`.

```text
n = len(encoded) + 1
a = 0
for i in 0, 2, 4, ..., n-3:
    a ^= encoded[i]
b = 1 ^ 2 ^ ... ^ n

perm = array of length n
perm[n-1] = a ^ b
for i = n-2 down to 0:
    perm[i] = encoded[i] ^ perm[i+1]
return perm
```

The even-indexed entries of `encoded` are disjoint adjacent pairs covering positions $0$ through $n-2$, so their XOR is the XOR of all elements except the last. XORing with the known total $T$ cancels every covered element twice except the missing one, yielding exactly `perm[n-1]` - the parity of $n$ guarantees the pairing leaves out the last position. Then the backward recurrence reconstructs each earlier element from its successor and the corresponding encoded entry; by induction every `perm[i]` equals the true value, since `encoded[i] = perm[i] XOR perm[i+1]` and XOR with `perm[i+1]` recovers `perm[i]`. The problem guarantees the answer exists and is unique, so the reconstruction is the only valid one.

## Complexity

- **Time:** $O(n)$ - one pass for `a`, one for `b`, one for the reconstruction.
- **Space:** $O(n)$ for the returned array, $O(1)$ extra.

## Edge cases

- $n = 3$: a single even-index entry `encoded[0]` anchors the last element.
- Encoded entries equal to 0: fine, XOR handles them, but a permutation has distinct values so adjacent values always differ.
- Maximum $n$ near $10^5$: values fit comfortably in a 32-bit integer.
- The first element may be anything in $1..n$; it is recovered last, from `encoded[0]` and `perm[1]`.
