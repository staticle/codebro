We need the sum of every positive `x` with `abs(n - x) <= k` and `(n & x) == 0`, modulo `10^9 + 7`. The compatible values all live in the window `[max(1, n - k), n + k]`, but `k` can be far larger than the number of bits of `n`, so walking the window is the naive trap. The AND condition is a per-bit condition, and the window is an interval, so the sum can be computed with a digit DP over the bits of the upper bound in `O(log n)`.

## The key observation

Define `F(t)` as the sum of all `x` in `[0, t]` with `(x & n) == 0`. The answer is `F(n + k) - F(max(1, n - k) - 1)`, taken modulo. Zero is included in `F` but contributes nothing to the sum, so it never needs special handling. Inside `F`, process bits from the highest down while tracking whether the prefix is still tight against `t`; whenever bit `i` of `n` is set, bit `i` of `x` must be 0.

## Approach

`dfs(i, tight)` returns a pair `(count, sum)` for the valid completions of bits `0..i`. For each allowed bit `c` at position `i`, recurse on the lower bits: the child contributes `cnt1` numbers whose lower bits sum to `s1`, and each of them also contributes `c << i`, so the total adds `s1 + cnt1 * (c << i)`. Memoizing on `(i, tight)` keeps it linear in the bit length.

```text
dfs(i, tight):
    if i < 0: return (1, 0)
    up = (num >> i) & 1 if tight else 1
    cnt = 0, sum = 0
    for c in 0..up:
        if ((n >> i) & 1) == 1 and c == 1: continue
        cnt1, s1 = dfs(i - 1, tight and c == up)
        cnt += cnt1
        sum += s1 + cnt1 * (c << i)
    return (cnt, sum)

right = dfs over n + k
left  = dfs over max(1, n - k) - 1
return (right - left) mod (10^9 + 7)
```

The invariant is that `dfs(i, tight)` counts exactly the bit strings on bits `0..i` that respect the AND mask and whose prefix does not exceed the corresponding prefix of `num` when `tight` is set. The sum recurrence is exact because completions partition by their bit `i`, and each completion's value is its lower bits plus `c << i`. Subtracting the two prefix sums leaves exactly the window, and adding the modulus before the final subtraction keeps the result non-negative.

## Complexity

- **Time:** `O(log n)` - two tight states per bit, each trying at most two bit values.
- **Space:** `O(log n)` for the memo table and recursion depth.

## Edge cases

- `n - k <= 0`: the lower bound clamps to 1, and `F(0)` only counts `x = 0`, which adds zero.
- `x = 0` satisfies the AND mask but is not positive; it is harmless because its sum contribution is zero.
- Huge `k`: the window width is irrelevant to the DP.
- Modular subtraction: add `10^9 + 7` before taking the remainder.
- Both the count and the sum must be reduced modulo at every step to avoid overflow.
