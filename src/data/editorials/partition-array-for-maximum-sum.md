Partition the array into contiguous blocks of length at most `k`, replace every element of a block by that block's maximum, and maximize the resulting total. The trap is greediness: extending a block while its maximum grows looks profitable, and assuming a fixed block size ignores that a long block can either amplify a large maximum or swallow elements better used elsewhere.

## The key observation

Look at the last block of an optimal partition of the first `i` elements. If it is `arr[j..i-1]` with `1 <= i - j <= k`, its contribution is `(i - j) * max(arr[j..i-1])`, and the part before it is an independent subproblem on `j` elements. So `f[i] = max over j of f[j] + (i - j) * max(...)`. Sweeping `j` from `i` downward maintains the block maximum in constant time, so each transition is `O(1)`.

## Approach

- `f[0] = 0`.
- For `i = 1..n`: keep `mx = 0` and try `j = i` down to `max(1, i-k+1)`, updating `mx` with `arr[j-1]` and relaxing `f[i] = max(f[i], f[j-1] + mx * (i-j+1))`.
- Return `f[n]`.

```text
n = len(arr)
f = [0] * (n + 1)
for i in 1 .. n:
    mx = 0
    for j in i down to max(1, i - k + 1):
        mx = max(mx, arr[j - 1])
        f[i] = max(f[i], f[j - 1] + mx * (i - j + 1))
return f[n]
```

By induction on `i`. Any partition of the first `i` elements ends with a block `arr[j..i-1]` of length at most `k`; its total is the partition's prefix total plus `(i-j+1) * max(block)`, and the prefix is at most `f[j-1]` by induction. That value is one of the candidates, so `f[i]` is at least the optimum. Conversely every candidate combines an optimal prefix partition with a legal block, so it is a real partition and cannot exceed the optimum. The two inequalities give equality, and `f[n]` is the answer.

## Complexity

- **Time:** `O(n * k)` - `n` prefixes times at most `k` block lengths.
- **Space:** `O(n)` for the DP array.

## Edge cases

- `k = 1`: no choice, the answer is the sum of the array.
- `k >= n`: a single block, so `n * max(arr)`.
- One element: `arr[0]`.
- All zeros: 0 regardless of the partition.
- Values up to $10^9$: the total is at most $500 \cdot 10^9$, which is exactly representable as a double.
- A long block with a modest maximum can beat several short blocks with larger maxima - the DP compares them all, which is why greedy fails.
