Count triples `i < j <= k` such that the xor of `arr[i..j-1]` equals the xor of `arr[j..k]`. With `n <= 300`, the naive trap is scanning all triples and recomputing each range xor - $O(n^4)$, or $O(n^3)$ with prefix xors - when an identity removes `j` from the condition entirely.

## The key observation

`a == b` exactly when `a ^ b == 0`, and `a ^ b` is the xor of the whole segment `arr[i..k]`. So validity depends only on the pair `(i, k)`: whenever that segment xors to zero, every split point `j` with `i < j <= k` gives a valid triple, for `k - i` triples in total.

## Approach

For each `i`, keep a running xor `s = arr[i]` and extend `k` from `i + 1` to `n - 1`, updating `s ^= arr[k]`. Whenever `s == 0`, add `k - i` to the answer. No separate loop over `j` is needed.

```text
ans = 0
for i in 0 .. n - 1:
    s = arr[i]
    for k in i + 1 .. n - 1:
        s = s xor arr[k]
        if s == 0:
            ans += k - i
return ans
```

For a fixed `(i, k)`, `s` is exactly `arr[i] ^ ... ^ arr[k]`. Splitting at `j` gives `a = xor(arr[i..j-1])` and `b = xor(arr[j..k])` with `a ^ b = s`. If `a == b` then `s = 0`. Conversely, if `s = 0` then `b = a ^ s = a` for every `j` in range, because xor is invertible (`x ^ x = 0`). All `k - i` splits are therefore valid, and the loop visits every `(i, k)` pair exactly once, so the total is exact. Both `j = i + 1` and `j = k` are included, so `a` or `b` may be a single element.

## Complexity

- **Time:** `O(n^2)` - one pass per starting index, with `O(1)` work per extension.
- **Space:** `O(1)` extra - two indices and a running xor.

## Edge cases

- `n = 1`: no `k` exists, answer 0.
- `arr = [1, 1, 1, 1, 1]`: every even-length segment xors to zero and contributes `k - i`, for 10.
- Zeros in the array: `[0, 0]` contributes 1; the running xor handles them like any value.
- Repeated values: each `(i, k)` is counted at its own position, so no triple is double counted or merged.
- Values up to `10^8`: the xor stays within the same bit width, and the count fits in a 32-bit int for `n = 300`.
