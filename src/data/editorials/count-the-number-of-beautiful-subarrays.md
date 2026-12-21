In one operation you pick two elements that share a set bit `k` and clear that bit in both. A subarray is beautiful if all its elements can be turned to zero this way. With `n` up to $10^5$, checking each of the $O(n^2)$ subarrays by simulating operations is far too slow; the trap is to attempt a greedy simulation instead of looking for the invariant the operation preserves.

## The key observation

Each operation clears bit `k` in two elements, so the number of set bits at position `k` in the subarray drops by exactly 2 - its parity never changes. Reaching all zeros requires every bit count to be even. Conversely, if every bit has an even count, the ones at each bit can be paired up arbitrarily and each pair cleared with one operation, so the subarray is beautiful exactly when the bitwise XOR of its elements is zero.

Now write `P[0] = 0` and `P[i] = nums[0] ^ ... ^ nums[i-1]`. The XOR of subarray `[l, r]` is `P[r+1] ^ P[l]`, which is zero precisely when `P[l] == P[r+1]`. Counting beautiful subarrays becomes counting pairs of equal prefix XORs.

## Approach

- Start with a frequency map `cnt = {0: 1}`, covering the empty prefix `P[0]`.
- Walk `x` through `nums`, updating `mask ^= x` so that `mask` is the next prefix XOR.
- Every earlier prefix equal to `mask` closes one beautiful subarray ending here: add `cnt[mask]` to the answer.
- Then record the new prefix with `cnt[mask] += 1`.

```text
cnt = {0: 1}
ans = 0
mask = 0
for x in nums:
    mask = mask XOR x
    ans = ans + cnt[mask]
    cnt[mask] = cnt[mask] + 1
return ans
```

Before processing `nums[i]`, `cnt[v]` is the number of indices `j <= i` with `P[j] = v`, and `ans` counts the beautiful subarrays whose right endpoint is smaller than `i`. After `mask` becomes `P[i+1]`, adding `cnt[mask]` counts exactly the subarrays ending at `i`, and the increment restores the invariant. So the final answer counts every beautiful subarray exactly once, by its right endpoint.

## Complexity

- **Time:** `O(n)` expected with a hash map, `O(n log n)` with a balanced map.
- **Space:** `O(n)` worst case for the map - one entry per distinct prefix XOR.

## Edge cases

- Zeros: `[0, 0]` has prefixes 0, 0, 0, so the answer is `1 + 2 = 3` - each single zero and the pair.
- A single zero element gives 1; a single nonzero element gives 0.
- No subarray with XOR zero: the answer is 0.
- The whole array is counted like any other subarray, beautiful or not.
- Values up to $10^6$ use at most 20 bits, so XORs fit in 32 bits.
- The answer can reach $n(n+1)/2 \approx 5 \cdot 10^9$ when every element is zero - use a 64-bit result in C++ or Java.
