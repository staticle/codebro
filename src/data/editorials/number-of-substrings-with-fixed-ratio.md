Given a binary string `s` and coprime integers `num1`, `num2`, count the non-empty substrings whose number of zeros to ones is exactly `num1 : num2`. With `|s|` up to $10^5$, checking every substring is $O(n^2)$ and hopeless. A tempting fix is to count zeros and ones per substring with prefix sums and divide by the gcd - still quadratic in the number of substrings.

## The key observation

For a substring, the counts are differences of prefix counts: `n0 = N0[r] - N0[l]` and `n1 = N1[r] - N1[l]`. The ratio condition `n0 : n1 = num1 : num2` is equivalent to

$$n0 \cdot num2 = n1 \cdot num1.$$

Rearrange as `n1 * num1 - n0 * num2 = 0`. For each prefix define the key

$$x = N1 \cdot num1 - N0 \cdot num2.$$

A substring from prefix `l` to prefix `r` has the required ratio exactly when `x[r] = x[l]`. Counting ratio substrings becomes counting pairs of equal prefix keys - the classic "subarray sum zero" trick.

## Approach

The reference keeps a hash map of key frequencies, seeded with the empty prefix's key `0`, plus running counts of zeros and ones. For each character it updates the counts, computes the key, adds the number of earlier prefixes with that same key, and then records the current key.

```text
n0 = n1 = 0
ans = 0
cnt = {0: 1}
for c in s:
    if c == '0': n0 += 1
    else: n1 += 1
    x = n1 * num1 - n0 * num2
    ans += cnt[x]
    cnt[x] += 1
return ans
```

The invariant is that `cnt` holds the frequencies of keys of all prefixes processed so far, including the empty prefix. Each earlier prefix with the same key as the current one delimits a substring whose count differences satisfy `n1*num1 - n0*num2 = 0`, hence the required ratio. Conversely every ratio substring has equal endpoint keys, so it is counted exactly once, at its right endpoint. Adding before incrementing ensures a prefix is never paired with itself, which excludes the empty substring.

## Complexity

- **Time:** $O(n)$ expected - one pass with constant-time hash operations.
- **Space:** $O(n)$ - at most `n + 1` distinct keys stored.

## Edge cases

- No zeros or no ones - the key never repeats (with positive `num1`, `num2`), so the answer is `0`.
- `num1 = num2 = 1` - counts substrings with equal zeros and ones, i.e. prefix-balance pairs.
- All zeros or all ones - keys are strictly monotone, so no substring qualifies.
- Overlapping substrings - counted independently, as each right endpoint pairs with every matching earlier prefix.
- Empty prefix - seeded as `0` so substrings starting at index `0` are counted.
- Large products - keys reach about $10^{10}$, so the C++ reference uses 64-bit integers.
