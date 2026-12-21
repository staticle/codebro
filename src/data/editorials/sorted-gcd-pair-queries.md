Every pair of `nums` contributes its GCD to `gcdPairs`, which is then sorted; up to `10^5` numbers means about `5 * 10^9` pairs, so neither generating nor sorting them is possible. What saves us is the small value range (`nums[i] <= 5 * 10^4`): the multiset of pairwise GCDs can be counted through divisibility, and queries become prefix-sum lookups. The naive trap is to answer each query by scanning values; instead count once for all values between 1 and the maximum.

## Approach

Let `cnt[v]` be the frequency of value `v` and `mx` the maximum. Process `d` from `mx` down to 1:

- `v` = number of elements divisible by `d` (sum of `cnt` over multiples).
- Subtract `cntG[j]` for every proper multiple `j` of `d`: those pairs were counted with a larger exact GCD.
- Add `v*(v-1)/2`, the pairs of multiples of `d`.

Now `cntG[d]` is the number of pairs whose GCD is exactly `d`. Prefix-summing gives `prefix[t]` = number of pairs with GCD at most `t`, so the sorted array's entry at index `q` is the smallest `t` with `prefix[t] > q` - exactly `bisect_right(prefix, q)`.

```text
cnt = frequencies of nums
for d = mx down to 1:
    v = 0
    for j = d, 2d, ... <= mx:
        v += cnt[j]
        cntG[d] -= cntG[j]      # still 0 when j == d
    cntG[d] += v * (v - 1) / 2
prefix = running sum of cntG
ans[q] = bisect_right(prefix, q) for each query
```

Among the `C(v,2)` pairs of multiples of `d`, each pair's GCD is a multiple of `d`, and for a multiple `j > d` the count `cntG[j]` is already exact because `j` was processed earlier. The subtraction therefore leaves exactly the pairs with GCD `d`, by descending induction. The prefix count is monotone, so `prefix[t]` is the exclusive ending index of value `t` in the sorted array; an index `q` belongs to `t` iff `prefix[t-1] <= q < prefix[t]`, which is precisely the first `t` with `prefix[t] > q`.

## Complexity

- **Time:** `O(mx log mx + q log mx)` - the harmonic sum `mx/1 + mx/2 + ...` is `O(mx log mx)`; each query is a binary search.
- **Space:** `O(mx)` - counts, exact-GCD counts and the prefix.

## Edge cases

- Duplicate values: `[2,2]` has one pair with GCD 2.
- Repeated queries are answered independently.
- `q = 0`: the smallest GCD.
- `q = n(n-1)/2 - 1`: the largest GCD.
- No pair with GCD 1: `prefix[1] = 0` and the search skips it.
- All values equal: every pair has that value as GCD.
