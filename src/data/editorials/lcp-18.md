Count pairs (one staple, one drink) whose prices sum to at most `x`, modulo $10^9 + 7$. Both arrays can hold $10^5$ entries, so the naive double loop is $10^{10}$ pairs. Sorting one side and binary searching per element of the other reduces it to $O((n + m) \log m)$.

## The key observation

Fix a staple priced `s`. A drink is valid exactly when its price is at most `x - s`, and in a sorted drinks array those are a prefix. So each staple needs one upper-bound search, and the number of valid drinks is the length of that prefix.

## Approach

Sort `drinks`; for each staple compute `remain = x - s`, skip when `remain < drinks[0]` (no drink can fit), otherwise binary search the last index with `drinks[index] <= remain` and add `index + 1` to the answer, reducing modulo $10^9 + 7$.

```text
sort(drinks)
ans = 0
for s in staple:
    remain = x - s
    if remain < drinks[0]: continue
    lo = 0, hi = len(drinks) - 1
    while lo < hi:
        mid = (lo + hi + 1) // 2
        if drinks[mid] <= remain: lo = mid
        else: hi = mid - 1
    ans = (ans + lo + 1) mod 1000000007
return ans
```

For a fixed staple the predicate `drinks[i] <= remain` is true on a prefix of the sorted array, so the binary search converges to its last true index `lo`; the guard `remain >= drinks[0]` guarantees index `0` is true, so `lo` is valid and `lo + 1` is the number of valid drinks. Summing over staples counts each pair of indices exactly once - plans are distinguished by indices, so equal prices in different positions count separately. Taking the modulus at each addition preserves the required residue without overflow.

## Complexity

- **Time:** $O(m \log m + n \log m)$ - sorting drinks once, then one search per staple.
- **Space:** $O(1)$ beyond the input (the sort is in place).

## Edge cases

- Nothing affordable: every staple is skipped, answer `0`.
- Everything affordable: each staple adds `drinks.length`, answer `n * m mod 1e9+7`.
- Duplicate drink prices: each position is a separate plan and the prefix count includes all of them.
- `x - s` exactly equal to a price: `<=` includes it.
- `x` smaller than the cheapest possible staple-drink pair.
- Large products overflow 32-bit before the modulus - reduce after each addition as the reference does.
