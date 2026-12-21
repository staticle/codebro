`n` is a positive integer up to $10^9$, and `powers` is the shortest non-decreasing list of powers of two summing to `n`. Each of up to $10^5$ queries asks for the product of a range of `powers`, modulo $10^9+7$. The naive trap is to assume range products need prefix products or a segment tree, and to build `powers` by repeatedly subtracting the largest power of two below the remainder. Both are overkill: since $n < 2^{30}$, `powers` has at most 30 entries, so multiplying each queried range directly is already bounded.

## The key observation

Binary representation is the unique minimal multiset of powers of two. If a multiset contained the same power twice, the two copies could be merged into one larger power, shrinking the count - so a minimal multiset has at most one copy of each power, and the only such representation of `n` is its set bits. `x = n & -n` isolates the lowest set bit of `n`, and subtracting it peels the representation off in increasing order.

## Approach

Extract the set bits into `powers`, then answer each query by multiplying that slice modulo $10^9+7$:

```text
powers = []
while n > 0:
    x = n & -n
    powers.append(x)
    n -= x

MOD = 1_000_000_007
ans = []
for (l, r) in queries:
    p = 1
    for i in l .. r:
        p = (p * powers[i]) mod MOD
    ans.append(p)
return ans
```

During extraction, `n` always equals the sum of the not-yet-peeled powers while `powers` holds the peeled ones in increasing order; `n & -n` is exactly the smallest remaining power, so the loop terminates with the minimal representation. For a query, the inner loop maintains that `p` is the product of `powers[l..i]` modulo `MOD` after iteration `i`. Starting from the empty product `1`, at `i = r` it is the requested range product. Reducing modulo at every step is valid because $(a \cdot b) \bmod m = ((a \bmod m)(b \bmod m)) \bmod m$, so the answers match the exact products modulo $10^9+7$.

## Complexity

- **Time:** $O(\log n + q \log n)$ - at most 30 powers, hence at most 30 multiplications per query; with $q \le 10^5$ that is about $3 \times 10^6$ operations.
- **Space:** $O(\log n)$ auxiliary for `powers`, plus $O(q)$ for the returned answers.

## Edge cases

- `n` a power of two: `powers` has a single entry, so every query is `[0,0]`.
- `n = 1`: `powers = [1]` and every answer is `1`.
- `n = 2^30 - 1`: all 30 powers are present, the largest possible list.
- `l == r`: the product is a single power.
- Products overflow 32-bit integers before reduction - the modulus must be applied every step (the Python reference gets arbitrary precision, the Java reference uses `long`).
- `n = 15`: `powers = [1,2,4,8]`, matching the example.
