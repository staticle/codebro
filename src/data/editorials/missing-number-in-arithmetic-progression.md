`arr` is an arithmetic progression with exactly one value removed, and the removed value was neither the first nor the last term. Return it. The guarantee about the endpoints is the constraint that matters: it means `arr[0]` and `arr[-1]` are the true endpoints of the original progression. The naive trap is to infer the common difference from `arr[0]` and `arr[1]`: when the missing value lies between them, as in `[15, 13, 12]`, that pair spans two steps (or has the wrong sign), and a walk that expects the next term goes wrong immediately.

## Approach

- The original progression has `len(arr) + 1` terms, with first term `arr[0]` and last term `arr[-1]`.
- The sum of an arithmetic progression with `k` terms is `(first + last) * k / 2`.
- Compute that full sum, then subtract the sum of the given array. The difference is exactly the removed value.
- Integer division is exact: if the term count is even the product already has a factor of two; if it is odd, the endpoints are separated by an even number of steps, so they have the same parity and their sum is even.

```text
n = len(arr)
full = (arr[0] + arr[-1]) * (n + 1) // 2
return full - sum(arr)
```

Let the original progression be $b_0, b_1, \dots, b_n$, so it has $n + 1$ terms where $n$ is the length of `arr`. Because the removed term was interior, $b_0 = arr[0]$ and $b_n = arr[-1]$, and `arr` is exactly $b_1, \dots, b_{n-1}$ minus one term. Therefore $\text{sum}(arr) = \text{full} - \text{missing}$, so the returned difference is the missing value. Nothing in the argument depends on the sign of the common difference, so decreasing progressions work the same way, and zero difference (all values equal) is also covered.

## Complexity

- **Time:** `O(n)` - one pass to sum the array.
- **Space:** `O(1)` extra.

## Edge cases

- Decreasing progression `[15, 13, 12]`: returns `14`.
- Constant progression `[7, 7, 7]`: returns `7`.
- Missing value adjacent to an endpoint, e.g. `[3, 7, 9]`: returns `5`.
- Negative or zero values: the sum formula only uses the endpoints, so it is unaffected.
- Large values: sums stay within the range of a 64-bit integer.
- Minimum length `3`: the progression still has at least one interior term on each side of the gap.
