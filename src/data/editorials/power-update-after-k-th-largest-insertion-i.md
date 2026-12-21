Same task as its sibling problem: after each query inserts a value, take the `k`-th largest element and update `p` to `p^x mod (10^9 + 7)`. The extra promise is that consecutive `k` values differ by less than 10. That small drift is the hint - a structure that rebalances locally beats one that answers global rank queries, so the reference keeps two balanced multisets and shuttles elements between them.

## The key observation

If one multiset `r` is intended to hold exactly the `k` largest elements, then a query only changes the target size from `k_prev` to `k_cur`, and `|k_cur - k_prev| < 10`. Each element moved between the two sets is `O(log n)`, so at most about a dozen moves per query - no order-statistic tree needed.

## Approach

Maintain two multisets `l` and `r` (a `TreeMap` from value to count) with sizes `sz1` and `sz2`, all initial elements in `r`. Per query: insert `val` into `r`, then move elements until `r` holds exactly `k` - while `sz2 < k` move the max of `l` into `r`, while `sz2 > k` move the min of `r` into `l`. The k-th largest is then `r`'s smallest key; raise `p` to it with binary exponentiation. (The reference first shuffles `r`'s smallest element into `l` before rebalancing; that step preserves the invariant and is omitted here.)

```text
l, r = two multisets (value -> count)
sz1 = 0
sz2 = n
for v in nums:
    r.add(v)
    sz2 += 1
for (val, k) in queries:
    r.add(val)
    sz2 += 1
    while sz2 < k:
        v = l.max(); l.remove(v); r.add(v)
        sz1 -= 1; sz2 += 1
    while sz2 > k:
        v = r.min(); r.remove(v); l.add(v)
        sz2 -= 1; sz1 += 1
    x = r.min()                        # k-th largest
    p = mod_pow(p, x, MOD)             # MOD = 1e9 + 7
    ans.append(p)
```

Correctness: after rebalancing, `r` contains exactly the `k` largest elements. Elements only cross between the sets in sorted order - when `r` is too small, the max of `l` is the next-smallest element overall, and when `r` is too big, the min of `r` is the next element to demote - so no out-of-order element can enter `r`. With `r` holding the top `k`, its minimum is the k-th largest. The multiset counts handle duplicates, and `mod_pow` keeps `p` reduced mod `1e9 + 7` with 64-bit-safe intermediates.

## Complexity

- **Time:** `O((n + q) log(n + q) + q log x)` - `O(1)` amortized moves per query thanks to the drift bound.
- **Space:** `O(n + q)` for the two trees.

## Edge cases

- `k` jumping by 9 still costs at most ~10 moves.
- `k = 1`: `r` holds only the maximum.
- Duplicates are stored as counts, so min/max queries stay correct.
- `p` stays in `[1, MOD - 1]`, so no power collapses to 0.