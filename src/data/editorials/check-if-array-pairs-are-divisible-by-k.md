We must split an even-length array into `n / 2` pairs whose sums are all multiples of `k`. The number of ways to pair elements is huge, so trying pairings is the trap; the constraint that matters is that divisibility only sees each value modulo `k`, which collapses the problem to balancing residue counts.

## The key observation

`(a + b) % k == 0` exactly when the residues `a % k` and `b % k` add to `0` modulo `k`. So a residue `r` can only be paired with `k - r`, and residue `0` only with itself. If the counts of complementary residues do not match, some element has no possible partner; if they do match, a pairing exists by simply matching elements across buckets.

## Approach

- Normalize each residue into `[0, k-1]` with `((x % k) + k) % k`. This matters for negative values: C++ and Java keep a negative remainder, Python does not.
- Count occurrences of each residue in an array `cnt`.
- If `cnt[0]` is odd, the zero-residue elements cannot be paired among themselves - return `false`.
- For every `r` from `1` to `k-1`, require `cnt[r] == cnt[k - r]` - return `false` on the first mismatch.
- Otherwise return `true`.

```text
cnt = array of k zeros
for x in arr:
    cnt[(x mod k + k) mod k] += 1

if cnt[0] is odd: return false
for r in 1 .. k-1:
    if cnt[r] != cnt[k - r]: return false
return true
```

Necessity is immediate: every pair contains one element of residue `r` and one of `k - r` (or two of residue `0`), so a valid pairing forces the counts to balance and `cnt[0]` to be even. Sufficiency: when the counts balance we can construct the pairing - take any element from bucket `r` and any from bucket `k - r`; their sum is divisible by `k` because `r + (k - r) ≡ 0`. Bucket `0` pairs internally two at a time. A subtle case is even `k`, where `r = k/2` is its own complement: the loop compares `cnt[r]` with itself, which is vacuous, but the total length `n` is even and all other buckets already pair off, so `cnt[k/2]` is forced even as well - its elements pair among themselves, and twice `k/2` is `k`.

## Complexity

- **Time:** `O(n + k)` - one pass over the array, one over the residues.
- **Space:** `O(k)` for the counts.

## Edge cases

- Negative values: normalize before counting, otherwise the bucket index can be negative.
- `k = 1`: every residue is `0`, so the answer is just "is `n` even" - always true under the constraints.
- `n = 2`: the single pair's sum must be divisible by `k`.
- Values that are already multiples of `k` all land in bucket `0` and need an even count.
- Even `k` with an odd number of midpoint-residue elements cannot happen when every other bucket balances and `n` is even, as argued above.
