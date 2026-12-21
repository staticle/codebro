Same question as the easy version - count pairs `i < j` whose hours sum to a multiple of 24 - but with up to `5 * 10^5` elements. The `O(n^2)` double loop now means about `1.25 * 10^11` pair checks, far past any time limit, and the answer itself can reach `n(n-1)/2 ≈ 1.25 * 10^11`, which does not fit a 32-bit integer: the Java reference returns `long`, and any accumulator must be 64-bit.

## Approach

Only residues modulo 24 matter. Keep 24 counters and sweep once: for each `x`, add the number of earlier elements whose residue is `(24 - x % 24) % 24`, then increment the bucket for `x % 24`. The bucket array has constant size, so the pass is linear; the extra `% 24` maps the complement 24 back to 0 so residue-0 elements pair with each other.

```text
cnt[0..23] = 0
ans = 0
for x in hours:
    r = x % 24
    ans += cnt[(24 - r) % 24]
    cnt[r] += 1
return ans
```

At index `j`, `cnt` holds exactly the multiset of residues of indices `< j`, so the added bucket size is exactly the number of valid partners `i < j`; every pair is counted once, at its larger index. A pair sums to a multiple of 24 iff its residues sum to 0 or 24, and for `r` in `0..23` the unique partner residue is `(24 - r) % 24`. Therefore the final `ans` is exactly the number of complete-day pairs, and duplicates are handled because buckets count occurrences rather than mere presence.

## Complexity

- **Time:** `O(n)` - a single pass over `hours`.
- **Space:** `O(1)` - 24 counters, independent of `n`.

## Edge cases

- The maximum answer `≈ 1.25 * 10^11` overflows `int`; use a 64-bit accumulator (Python and TypeScript do so implicitly).
- All elements 24: every pair is valid, answer `n(n-1)/2`.
- Residue 0 pairs with residue 0, and residue 12 with 12 - the `% 24` handles both.
- Single element: 0 pairs.
- Values near `10^9`: reduced modulo 24 before use, so no overflow.
- Residues that never complement anything: the answer is 0.
