The K-or of an array is the bitwise generalization of OR: bit $b$ of the result is 1 when at least $k$ of the numbers have bit $b$ set. With at most 50 numbers below $2^{31}$, there is no combinatorial difficulty - the only thing to get right is counting bits rather than trying to reason about whole numbers.

## Approach

Bit positions are independent: the condition for bit $b$ of the answer involves only bit $b$ of each input. So for each of the 32 positions, count how many numbers have that bit set, and set the bit in the answer when the count reaches $k$. Shifting each number right by $b$ and masking with 1 extracts the bit.

```text
ans = 0
for b from 0 to 31:
    cnt = 0
    for x in nums:
        cnt += (x >> b) & 1
    if cnt >= k:
        ans |= 1 << b
return ans
```

Each output bit is decided by exactly the rule that defines K-or, and different bit positions never interact, so assembling the result bit by bit is exact. The count for a position is a straightforward tally, so no position is set that should not be, and none is missed.

## Complexity

- **Time:** `O(32 * n)` - 32 positions times one pass over the array; effectively `O(n)` with a constant factor.
- **Space:** `O(1)` - a counter and an accumulator.

## Edge cases

- `k = 1`: every bit present anywhere is set, so the answer is the plain OR of all numbers.
- `k = n`: only bits present in every number survive, so the answer is the AND of all numbers.
- No bit reaches the threshold (for example `k` equal to the array length with mixed numbers): the answer is 0.
- Zeros contribute no bits and simply lower the counts.
- Values are below $2^{31}$, so bit 31 is always 0 and the 32-iteration bound is safe; higher positions are never needed.
