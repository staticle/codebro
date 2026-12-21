`nums` contains up to `10^5` integers but at most 50 distinct values; `quantity` has at most 10 customers. Each customer must receive `quantity[i]` copies of one single value - all equal - and every customer must be satisfied. Decide whether that is possible. The trap is greedy: matching the largest order to the largest count feels natural but is not optimal, since a big count may need to be split among small orders while a medium count serves the big one. With at most 10 customers, the intended state is a bitmask of customers.

## Approach

Collapse `nums` into the counts of its distinct values, `arr`. Precompute `s[mask]`, the total quantity demanded by the customers in `mask`, by stripping the lowest set bit: `s[mask] = s[mask ^ lowbit] + quantity[lowbit]`.

Let `f[i][mask]` mean "the first `i + 1` distinct values can satisfy exactly the customers in `mask`". Base: `f[i][0] = true` for every `i`. For `mask > 0`:

- If `i > 0` and `f[i - 1][mask]`, then true - value `i` is simply unused.
- Otherwise try every non-empty submask `k` of `mask`: if the customers in `k` can be served by earlier values (`f[i-1][mask ^ k]`, or `mask == k` when `i == 0`) and `s[k] <= arr[i]`, then true.

The answer is `f[U - 1][(1 << m) - 1]`, where `U` is the number of distinct values.

```text
m = len(quantity)
s[mask] = sum of quantity over set bits of mask
arr = counts of distinct values in nums
f[i][0] = true for all i
for i in 0..len(arr)-1:
    for mask in 1..(1<<m)-1:
        if i > 0 and f[i-1][mask]: f[i][mask] = true; continue
        for k = mask; k > 0; k = (k - 1) & mask:
            ok1 = (mask == k) if i == 0 else f[i-1][mask ^ k]
            if ok1 and s[k] <= arr[i]: f[i][mask] = true; break
return f[len(arr)-1][(1<<m)-1]
```

An assignment partitions the customers among the distinct values, and a value can serve any subset whose total demand fits its count - individual customers need nothing more, because each customer's copies all come from that one value. `f[i][mask]` is true exactly when `mask` can be partitioned into served subsets among values `0..i`, which the recurrence enumerates: value `i` either serves nothing (inherit `f[i-1][mask]`) or serves a non-empty submask `k`, with the rest satisfied earlier. Induction on `i` and `mask` proves both directions.

## Complexity

- **Time:** `O(n + U * 3^m)` - enumerating submasks of every mask sums to `3^m`, with `U <= 50` and `m <= 10` (about 3 million steps worst case).
- **Space:** `O(U * 2^m)` for the table (one previous row suffices) plus `O(2^m)` for the subset sums.

## Edge cases

- One customer: possible iff some count is at least the quantity.
- A quantity larger than every count: false - a customer cannot split across values.
- Duplicate quantities: still distinct customers, tracked by mask bits.
- Total demand exceeding the balls: the `s[k] <= arr[i]` checks make it fail naturally.
- A value serving nobody: the inherit branch.
- One distinct value with several customers: at most one can be served.
