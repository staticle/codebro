Given an integer array `nums`, return the bitwise OR of the sums of all possible subsequences. With `n` up to `10^5` there are `2^n` subsequences, so generating sums is hopeless; the empty subsequence sums to `0`, which never changes an OR. What we actually need is, for each bit position, whether *some* subsequence sum has that bit set.

## The key observation

A single element with bit `i` set is already a witness for bit `i`. Two witnesses at bit `i` can be combined: their sum contributes `2 * 2^i`, which carries into bit `i + 1`. So the bits behave like a tally of available witnesses, where pairs at one level feed the next level up. The reference implements exactly this tally.

## Approach

The reference counts, for every bit, how many array elements have it set, then sweeps the bit positions upward:

1. For each value, for each bit `0..30`, increment `cnt[i]` when the bit is set.
2. For `i` from `0` to `62`: if `cnt[i]` is positive, set bit `i` of the answer.
3. Carry `cnt[i] // 2` into `cnt[i + 1]`, since each pair of witnesses at level `i` produces one at level `i + 1`.
4. Return the accumulated answer.

The sweep goes to 62 because the maximum total sum is about `10^5 * 10^9 < 2^47`, and carries can push a bit above the highest bit present in any single element.

```text
cnt = [0] * 64
for v in nums:
    for i in 0 .. 30:
        if (v >> i) & 1:
            cnt[i] += 1
ans = 0
for i in 0 .. 62:
    if cnt[i] > 0:
        ans |= 1 << i
    cnt[i + 1] += cnt[i] // 2
return ans
```

Interpret `cnt[i]` during the sweep as a number of disjoint witness groups, each backed by a subset of elements whose sum has bit `i` set. An initial unit is a single element carrying that bit. A carry pairs two disjoint groups at level `i`; their sums each contain `2^i` plus lower parts, and the two lower parts together are less than `2^(i+1)`, so the combined sum still has bit `i + 1` set. Hence a positive count always certifies a real subsequence sum, and the answer never contains a false bit. Conversely, the carry chain is binary addition of all the element contributions: if no unit reaches level `i`, the total mass below it is smaller than `2^i`, so no subset can ever set that bit. Every bit that some subsequence sum can produce is therefore set at the level where its witnesses accumulate.

## Complexity

- **Time:** `O(64 * n)` - 31 bit checks per element plus a fixed 64-step sweep.
- **Space:** `O(64)` - the counter array.

## Edge cases

- All zeros: every count is zero, so the answer is `0`.
- A single element: the answer is that element, since the sums are `0` and `v`.
- Duplicate values: each copy adds an independent witness, so pairs carry correctly.
- An element with the top allowed bit (30) can still produce a bit-31 witness by pairing with another.
- The empty subsequence contributes `0` and is irrelevant to the OR.
- Zeros mixed with non-zeros change nothing.
