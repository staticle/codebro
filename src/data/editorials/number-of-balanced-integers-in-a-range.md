Count integers in `[low, high]`, with bounds up to $10^{15}$, whose alternating digit sum - digits at odd positions minus digits at even positions, leftmost being position 1 - is zero, counting only numbers with at least two digits. A linear scan is impossible at $10^{15}$ candidates; the decimal representation is what the condition reads, so a digit DP over it is the natural tool.

## The key observation

The answer is `count(high) - count(low - 1)`, where `count(x)` counts balanced values in `[0, x]`. `count(x)` is a digit DP over the decimal string of $x$ tracking three things: the position, the signed running difference of digits (`+` for even indices, `-` for odd), and whether the prefix is still tight to $x$. Leading zeros are harmless: padding a shorter number to the width of $x$ flips the sign of every digit's contribution uniformly when the padding is odd, which preserves the test `diff == 0`.

## Approach

Clamp: if `high < 11` return 0, since 11 is the smallest balanced number (two equal digits); otherwise set `low = max(low, 11)`. Then run the memoized DP on the string of `low - 1` and on the string of `high`, clearing the cache between the two runs, and subtract.

```text
if high < 11: return 0
low = max(low, 11)
dfs(pos, diff, tight):
    if pos == len(digits): return 1 if diff == 0 else 0
    if not tight and (pos, diff) memoized: return memo
    up = digits[pos] if tight else 9
    total = 0
    for i in 0..up:
        total += dfs(pos+1, diff + i * (pos even ? +1 : -1), tight and i == up)
    if not tight: memoize (pos, diff) -> total
    return total
return dfs(high) - dfs(low - 1)
```

Every integer in `[0, x]` is enumerated exactly once as a fixed-width digit string of $x$'s length, leading zeros included; the `tight` flag restricts prefixes to those not yet exceeding $x$, and free branches are memoized on `(pos, diff)`. A completed string contributes iff its alternating sum is zero. One-digit positive numbers can never contribute - their diff equals the digit itself - and the value 0 contributes to both counts, canceling in the subtraction; the clamp to 11 keeps the lower endpoint from pulling in anything below the smallest balanced number. The sign-flip note above is what makes fixed-width padding safe for the balance test.

## Complexity

- **Time:** $O(D^2)$ per count with $D \le 16$ digits - $O(D)$ positions times $O(D)$ diff values times 10 transitions - effectively constant.
- **Space:** $O(D^2)$ for the memo, cleared between the two counts.

## Edge cases

- `high < 11`: no balanced number exists, return 0.
- `low = high = 11`: answer 1; `low = high = 1234`: alternating sum $1 - 2 + 3 - 4 = -2$, answer 0.
- Padding parity: a 3-digit number counted in a 15-digit DP gets its signs flipped only if the padding is odd - the zero test is unaffected.
- The number 0 satisfies `diff == 0` but is excluded by the subtraction and the two-digit requirement.
- $10^{15}$ has 16 digits: diff stays within $\pm 72$, well inside the Java reference's bias of 90.