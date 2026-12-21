Swapping two positions of `nums1` costs the sum of the indices, and we need `nums1[i] != nums2[i]` everywhere at minimum total cost (or `-1`). The naive trap is to fix conflicts one by one with the nearest helper index; the real difficulty is a single value dominating the conflicts, and ignoring it produces either an invalid result or an overestimate.

## The key observation

Call a position bad when `nums1[i] == nums2[i]`. A bad position can only stop being bad if its `nums1` value is swapped, so every bad index participates in some swap and the sum of all bad indices is an unavoidable baseline - a swap of `i` and `j` costs exactly `i + j`, and pairing up bad positions spends each bad index exactly once. Swapping two bad positions with different values fixes both. The only obstacle is a value `v` occurring more than half of the bad positions: if it occurs `count` times, `m = 2 * count - same` copies cannot find a partner among the other bad positions. Each such copy must be swapped with an outside position whose two values are both different from `v`; otherwise the conflict simply moves. The cheapest `m` eligible indices are therefore chosen.

## Approach

First pass over the positions: for each bad index add `i` to the answer, increment `same`, and count `nums1[i]`. Find a value with `count * 2 > same` (there can be at most one) and set `m = count * 2 - same`, `lead = value`. Second pass: whenever `m > 0` and the position is not bad and neither `nums1[i]` nor `nums2[i]` equals `lead`, add `i` to the answer and decrement `m`. Return `-1` if `m` is still positive.

```text
ans = same = 0
cnt = empty counter
for i, (a, b) in enumerate(zip(nums1, nums2)):
    if a == b:
        same += 1
        ans += i
        cnt[a] += 1

m = 0; lead = none
for value, c in cnt:
    if c * 2 > same:
        m = c * 2 - same
        lead = value

for i, (a, b) in enumerate(zip(nums1, nums2)):
    if m > 0 and a != b and a != lead and b != lead:
        ans += i
        m -= 1

return -1 if m > 0 else ans
```

At most one value can exceed half of `same`. If no value does, the bad positions admit a pairing that resolves all conflicts at exactly the baseline cost. If `lead` does, each of the `m` excess copies must leave the bad set, and the second pass spends the smallest eligible indices on exactly those copies; the modified outside positions remain valid because `lead` differs from their `nums2` value. When fewer than `m` eligible positions exist, no arrangement is possible and `-1` is correct. The running total can reach $O(n^2)$, about $5\cdot 10^9$, so use 64-bit arithmetic.

## Complexity

- **Time:** $O(n)$ - two passes plus a scan over the counts.
- **Space:** $O(n)$ - the counts (values are bounded by `n`).

## Edge cases

- No conflicts: both passes change nothing and the answer is 0.
- A single value fills every bad position (e.g. `[1,2,2]` vs `[1,2,2]`): `m > 0` with no eligible outside index, returns `-1`.
- All positions bad with distinct values: no majority, answer is the sum of all indices.
- Majority value but enough outsiders: the cheapest eligible indices are used.
- Positions holding `lead` on either side are skipped.
- Large `n`: index sums overflow 32-bit, so accumulate in a 64-bit type.
