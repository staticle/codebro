`big_nums` concatenates the powerful arrays - the sorted powers of two whose sum is `i` - for `i = 1, 2, 3, ...`. Each query asks for a product over a huge index range (up to `10^15`) modulo `mod`. Materializing the array is impossible, and multiplying element by element is hopeless too. The key observation is that every element of `big_nums` is a power of two, so the product of a range is `2` raised to the sum of exponents in that range. The problem becomes: compute prefix exponent sums, then use modular exponentiation.

## The key observation

For the numbers `0 .. 2^b - 1` let `cnt[b]` be the number of elements they contribute to `big_nums` and `sum[b]` the sum of their exponents. Splitting at the top bit:

- `cnt[b] = 2 * cnt[b-1] + 2^(b-1)` - the second half is the first half with bit `b-1` additionally set.
- `sum[b] = 2 * sum[b-1] + (b-1) * 2^(b-1)` - that extra bit adds `b-1` per number.

A function `idx_sum(x)` accumulates both quantities for the numbers `0 .. x` by peeling off the highest set bit of `x`: take the full block below it, then charge the top bit for the `x' + 1` numbers that share it and recurse on the lower parts `0 .. x'`. With that, the prefix exponent sum `f(i)` (first `i` elements) is found by binary search for the largest `x` with `idx_sum(x).count < i`, then walking the powerful array of `x + 1` from its lowest set bits.

## Approach

```text
precompute cnt[b], sum[b] for b = 0 .. M

idx_sum(x):                 # over numbers 0..x inclusive
    idx = total = 0
    while x > 0:
        b = highest set bit of x
        idx += cnt[b]
        total += sum[b]
        x -= 1 << b
        idx += x + 1
        total += (x + 1) * b
    return idx, total

f(i):                       # exponent sum of big_nums[0..i-1]
    binary search largest x with idx_sum(x).idx < i
    total, idx = idx_sum(x)
    offset = i - idx
    y = x + 1
    repeat offset times:
        low = y & -y
        total += log2(low)
        y -= low
    return total

for [from, to, mod] in queries:
    e = f(to + 1) - f(from)
    answer.append(pow(2, e, mod))
```

`idx_sum` is exact because the numbers `0 .. x` are partitioned into the block `0 .. 2^b - 1` and the numbers with bit `b` set, whose lower parts run over `0 .. x - 2^b`. The powerful array lists powers of two in increasing order, which is exactly the order of `y`'s set bits from lowest to highest, so taking the lowest set bits `offset` times reconstructs the elements at the requested positions. Hence `f` returns the true prefix exponent sum and each query is the correct product.

## Complexity

- **Time:** `O(M)` preprocessing, `O(M^2)` per query for the binary search (`O(M)` calls to an `O(M)` accumulation) - with `M = 50` this is tiny.
- **Space:** `O(M)` for the tables.

## Edge cases

- `mod = 1`: every answer is `0`, which `pow` handles naturally.
- `from = 0`: `f(0) = 0`.
- `from = to`: a single element `2^b`, answer `2^b mod mod`.
- Exponent `0`: answer `1 mod mod`.
- Values near `10^15`: handled by the binary search, no array is ever built.
