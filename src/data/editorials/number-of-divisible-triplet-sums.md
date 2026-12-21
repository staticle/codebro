Count index triplets `i < j < k` whose values sum to a multiple of `d`. With `n` up to 1000, the triple loop is about `10^9` operations in the worst case - too slow - and the naive trap is exactly that `O(n^3)` enumeration. Sums up to `3 * 10^9` also strain 32-bit arithmetic, so residues should be taken early. Fixing the middle index turns the third loop into a lookup.

## Approach

Fix `j` as the middle of the triplet. Any `i < j` can only pair with `k > j`, so keep a frequency map `cnt` of `nums[i] % d` for all `i < j`. For each `k > j`, the triplet sums to 0 modulo `d` exactly when `nums[i] ≡ -(nums[j] + nums[k]) (mod d)`, so add `cnt[(d - (nums[j] + nums[k]) % d) % d]`. The outer `% d` handles the case where `nums[j] + nums[k]` is already a multiple of `d`: then the needed residue is 0, not `d`. After the inner loop, insert `nums[j] % d` into `cnt` so it becomes a valid left element for later middles.

```text
cnt = empty map
ans = 0
for j in 0 .. n-1:
    for k in j+1 .. n-1:
        x = (d - (nums[j] + nums[k]) mod d) mod d
        ans += cnt[x]
    cnt[nums[j] mod d] += 1
return ans
```

At the start of iteration `j`, `cnt` holds exactly the residues of indices `0..j-1`, because index `t` is inserted at the end of iteration `t`. So for a fixed pair `(j, k)`, `cnt[x]` is precisely the number of `i < j` completing a divisible triplet, and every triplet has a unique middle `j`, hence is counted in exactly one iteration. No triplet is counted twice and none is missed.

## Complexity

- **Time:** `O(n^2)` - the inner loop runs about `n^2/2` times with `O(1)` map work.
- **Space:** `O(min(n, d))` for the residue counts.

## Edge cases

- `d = 1`: every triplet qualifies; the answer is `n(n-1)(n-2)/6`.
- `n < 3`: no triplets, answer 0.
- Large values (`10^9`) and large `d`: take residues before adding to avoid overflow, and the map stays sparse.
- Repeated values, e.g. `[3,3,3,3]` with `d = 3`: all four triplets count.
- `d` larger than every pair sum: `x` is just `d - sum`, and only an `i` with exactly that residue matches.
- The answer can approach `C(1000,3) ≈ 1.66 * 10^8`, which still fits in 32 bits.
