A subarray is nice when it contains exactly $k$ odd numbers. With $n$ up to 50000, checking every subarray is $O(n^2)$ - about $1.25 \cdot 10^9$ pairs - so it is too slow. The key is that the actual values are irrelevant: only parity matters, and the number of odds in a subarray is a difference of two prefix counts. Count how many earlier prefixes have exactly the right odd count and each one identifies a nice subarray.

## Approach

Track `t`, the number of odd values seen so far as a prefix sum. Keep a frequency map `cnt` from prefix odd-count to how many prefixes produced it, initialized with `cnt[0] = 1` for the empty prefix. At each element, update `t += v & 1`. A subarray ending here has exactly $k$ odds when its left prefix had count `t - k`, so add `cnt[t - k]` to the answer, then record the current prefix with `cnt[t] += 1`.

```text
cnt = {0: 1}
t = 0
ans = 0
for v in nums:
    t += v & 1
    ans += cnt.get(t - k, 0)
    cnt[t] += 1
return ans
```

Before position $i$ is processed, `cnt` holds the frequencies of the prefix counts of all $i$ prefixes ending before it (including the empty prefix). For each earlier prefix $p$ with count `t - k`, the subarray from $p+1$ to $i$ contains exactly $k$ odds, and every nice subarray ending at $i$ arises from exactly one such $p$. Summing over all right endpoints counts every subarray once, without double counting. Missing keys simply contribute 0, so `t - k` may be negative.

## Complexity

- **Time:** $O(n)$ - one pass with hash-map operations.
- **Space:** $O(n)$ for the frequency map, which holds at most one entry per distinct prefix count.

## Edge cases

- No odd numbers and $k \ge 1$: the answer is 0.
- $k$ larger than the total number of odds: 0.
- All values odd and $k = n$: exactly one subarray, the whole array.
- $k = 0$ is not allowed by the constraints, but the code would correctly count all-even subarrays.
- The answer can be around $n^2/2 \approx 1.25 \cdot 10^9$, so use a 64-bit type in languages with fixed-width integers.
- Duplicate values are irrelevant; only `v & 1` is ever used.
