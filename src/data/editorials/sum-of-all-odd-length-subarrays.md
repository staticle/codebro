Sum the elements of every contiguous subarray of `arr` whose length is odd, counting each subarray's full sum. `arr` has at most 100 positive entries, so even an $O(n^3)$ enumeration passes, but the follow-up asks for $O(n)$ - and the reference gets it with a two-state dynamic program over subarrays ending at each index.

The naive trap is to recompute each subarray sum from scratch, or to notice only afterwards that extending an even-length subarray by one element flips its parity. The reference makes that parity flip the state: it keeps the totals of odd- and even-length subarrays ending at `i`, so each extension is a single addition.

## Approach

Let `f[i]` be the sum of all odd-length subarrays ending at `i`, and `g[i]` the sum of all even-length subarrays ending at `i`.

- Initialize `f[0] = arr[0]`, `g[0] = 0`, and `ans = f[0]`.
- For `i >= 1`:
- Every even-length subarray ending at `i-1`, extended by `arr[i]`, becomes an odd-length subarray ending at `i`: that contributes `g[i-1]` plus `arr[i]` once per extended subarray.
- There is also the singleton `[arr[i]]`.
- In total there are `i // 2 + 1` odd-length subarrays ending at `i`, so `f[i] = g[i-1] + arr[i] * (i // 2 + 1)`.
- Symmetrically, `g[i] = f[i-1] + arr[i] * ((i + 1) // 2)`.
- Add `f[i]` to the answer.

```text
f[0] = arr[0]; g[0] = 0; ans = arr[0]
for i in 1 .. n-1:
    f[i] = g[i-1] + arr[i] * (i // 2 + 1)
    g[i] = f[i-1] + arr[i] * ((i + 1) // 2)
    ans += f[i]
return ans
```

The counts are exact: odd lengths ending at `i` are `1, 3, ..., i+1`, which is `i // 2 + 1` values; even lengths are `2, 4, ...`, which is `(i + 1) // 2`. The recurrence partitions the odd-length subarrays ending at `i` into the singleton and extensions of even-length subarrays ending at `i-1`, a disjoint and complete cover, and each extension adds `arr[i]` exactly once - precisely the `g[i-1] + arr[i] * (i // 2 + 1)` formula. By induction `f[i]` and `g[i]` are the true sums, and `ans` accumulates `f[i]` over all indices, so it is the sum of every odd-length subarray, each counted once at its right endpoint.

## Complexity

- **Time:** $O(n)$ - constant work per index.
- **Space:** $O(n)$ for the two arrays; only `f[i-1]` and `g[i-1]` are needed, so it reduces to $O(1)$.

## Edge cases

- `n = 1`: the answer is `arr[0]`.
- `[1, 2]`: odd subarrays `[1]`, `[2]` give 3.
- `[10, 11, 12]`: `10 + 11 + 12 + 33 = 66`.
- All-equal values: the DP never assumes distinctness.
- The sum fits in a 32-bit int for the given limits, but the reference uses the widest type of the language to be safe.
