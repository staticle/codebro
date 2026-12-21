For each starting index `i`, the maximum OR achievable by a subarray starting at `i` is just the OR of the whole suffix `nums[i..]`, because OR never loses bits when the subarray grows. Among subarrays reaching that OR, report the shortest length. With `n` up to $10^5$, checking each start against every end is $O(n^2)$. A sliding window is the other trap: OR is not invertible, so shrinking from the left cannot restore the previous state the way a sum or count can.

## The key observation

Track, for each of the 32 bit positions, the last index where that bit is set. At start `i`, a bit is present in the suffix OR exactly when its last index is $\ge i$. The shortest subarray from `i` with the full suffix OR must reach the furthest such index - every bit has to be included, and the furthest one forces the end. Bits set in `nums[i]` itself are already covered at distance 1, which is why the length starts at 1. Scanning `i` from right to left updates the last index of each set bit for free.

## Approach

Initialize `last[b] = -1` for all 32 bits. For `i` from `n-1` down to 0: for each bit `b`, if `nums[i]` has `b`, set `last[b] = i`; otherwise, if `last[b] != -1`, the subarray must extend to `last[b]`, so `length = max(length, last[b] - i + 1)`. Store `length` in `answer[i]`. Values are below $2^{30}$, so 32 bit positions cover every input.

```text
last[0..31] = -1
answer = array of n ones
for i = n-1 down to 0:
    length = 1
    for b in 0..31:
        if nums[i] has bit b:
            last[b] = i
        else if last[b] != -1:
            length = max(length, last[b] - i + 1)
    answer[i] = length
return answer
```

Invariant: at the start of iteration `i`, `last[b]` is the largest index $\ge i$ where bit `b` occurs in `nums[i..]`, or -1 if it never occurs. Processing `i` updates exactly the bits it contains (their largest occurrence becomes `i`) and leaves the rest, so the invariant carries to `i-1`. The maximum OR from `i` contains exactly the bits with `last[b] != -1`, and any subarray achieving it must contain an occurrence of each such bit, hence must end at or after the largest `last[b]`; ending exactly there suffices because all bits are present by then. So the maximum over bits of `last[b] - i + 1`, floored at 1, is exactly the shortest length.

## Complexity

- **Time:** $O(32n) = O(n)$.
- **Space:** $O(32)$ extra plus the $O(n)$ output.

## Edge cases

- All zeros: every answer is 1 - the suffix OR is 0, already achieved by the element itself.
- Single element: answer `[1]`.
- A bit that first appears far to the right: it stretches every earlier answer.
- Bits set in `nums[i]`: they never stretch beyond 1.
- Duplicate numbers: the last occurrence matters, not the count.
- Large values near $10^9$: still under $2^{30}$, so the 32-bit loop is safe.
