We must pick exactly `k` disjoint, ordered subarrays and maximize the alternating weighted sum `k*sum(sub_1) - (k-1)*sum(sub_2) + ... + sum(sub_k)`. The j-th subarray's coefficient is fixed by its position: `(-1)^(j-1) * (k-j+1)`. With `n` up to `10^4` but `n*k <= 10^6`, the constraint is a hint that an `O(nk)` dynamic program is intended. The naive trap is enumerating subarray boundaries - `O(n^2 k)` or exponential - or assuming subarrays must cover the array or be separated by gaps; they need neither.

## Approach

Let `f[i][j][t]` be the best strength using the first `i` elements with exactly `j` subarrays chosen, where `t = 1` means element `i` is inside the j-th subarray and `t = 0` means we are between subarrays. For subarray number `j`, the weight is `w = k - j + 1` and the sign is positive for odd `j`, negative for even `j`.

At each element `x` there are three choices: skip it (`t = 0`, carrying the max of both previous states), extend the open subarray (`j` unchanged, add `sign * x * w`), or start a new subarray (`j - 1` becomes `j`, from the best of either previous state). The answer is the best state after all elements with `j = k`.

```text
f[0][0][0] = 0, everything else = -infinity
for i in 1..n:
    x = nums[i-1]
    for j in 0..k:
        sign = +1 if j is odd else -1
        w = k - j + 1
        f[i][j][0] = max(f[i-1][j][0], f[i-1][j][1])
        f[i][j][1] = max(f[i][j][1], f[i-1][j][1] + sign * x * w)
        if j > 0:
            f[i][j][1] = max(f[i][j][1], max(f[i-1][j-1][0], f[i-1][j-1][1]) + sign * x * w)
return max(f[n][k][0], f[n][k][1])
```

The invariant is that the states describe every selection of `j` disjoint subarrays within the prefix, with `t` recording whether the last chosen subarray is still open. Each transition corresponds to one legal action on `x`, and every legal selection decomposes into such actions, so the DP covers all candidates. Starting a new subarray from the open state is allowed because subarray `j-1` may end at `i-1` and `j` begin at `i` - they remain disjoint and ordered. The `-infinity` sentinel keeps impossible states from leaking into the maximum, which matters because the answer can be negative.

## Complexity

- **Time:** `O(n * k)` - each state has constant transitions.
- **Space:** `O(n * k)` for the table; two layers reduce it to `O(k)`.

## Edge cases

- `k = 1`: the answer is the maximum subarray sum, but exactly one non-empty subarray is mandatory, so it can be negative.
- `k = n`: every element is its own subarray, and the sign alternates across all of them.
- All-negative input with `k = 1`: the best single element wins, and the `-infinity` sentinel prevents picking "nothing".
- Adjacent chosen subarrays are legal, so no explicit gap handling is needed.
- Large elements (`10^9`) times weights (`k <= 10^4`) exceed 32 bits; the reference Python is unbounded and the C++/Java equivalents need 64-bit integers.
