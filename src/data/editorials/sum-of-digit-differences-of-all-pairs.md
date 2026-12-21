All numbers have the same digit count `m <= 9`, and the digit difference of two numbers is the number of positions where their digits differ. We need the sum over all unordered pairs. Comparing every pair digit by digit costs `O(n^2 m)` - roughly $10^{10}$ operations for $n = 10^5$ - which is the trap. The key is that the digit difference decomposes by position, so each position can be counted independently.

## The key observation

At one digit position, suppose digit `d` appears `cnt[d]` times among the `n` numbers. A pair differs at this position unless both numbers carry the same digit there, so the number of differing pairs is

$$\binom{n}{2} - \sum_{d=0}^{9} \binom{cnt[d]}{2} = \frac{1}{2}\sum_{d=0}^{9} cnt[d] \cdot (n - cnt[d]).$$

Summing this over all positions counts each pair once per differing digit, which is exactly its digit difference.

## Approach

The reference repeatedly strips the last digit: for each of the `m` positions, count the units digit of every number, add `sum(cnt[d] * (n - cnt[d])) / 2`, then divide every number by 10. The digit count is `floor(log10(nums[0])) + 1`, computed before any mutation. The division is exact only at the end because the per-position formula is symmetric.

```text
n = len(nums)
m = floor(log10(nums[0])) + 1
ans = 0
for k in 0..m-1:
    cnt = [0] * 10
    for i in 0..n-1:
        cnt[nums[i] % 10] += 1
        nums[i] = nums[i] // 10
    for d in 0..9:
        ans += cnt[d] * (n - cnt[d])
return ans // 2
```

The invariant is that after `k` rounds, `nums[i]` holds the digits of the original number above position `k-1`, so the units digit in round `k` is the original digit at position `k`. Each round therefore counts differing pairs at one position exactly once, and summing over positions gives the total. The final halving is valid because every unordered pair is counted twice, once from each direction.

## Complexity

- **Time:** `O(n m)` with `m <= 9` - one pass per digit position.
- **Space:** `O(1)` beyond the input array (ten counters).

## Edge cases

- All numbers identical: every position has a single digit, so the answer is `0`.
- `n = 2`: the answer is just the digit difference of the single pair.
- A position where every number has the same digit contributes nothing.
- Accumulation must be 64-bit: the total can exceed the 32-bit range, which is why the Java reference uses `long` and the JavaScript one uses `BigInt`.
- The problem guarantees a common digit count, so no leading-zero alignment is needed.
