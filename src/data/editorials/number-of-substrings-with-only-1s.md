Count the substrings of a binary string that consist only of `1`s, modulo $10^9+7$, for `s` up to $10^5$ characters. The naive trap is enumerating all $O(n^2)$ substrings and checking each one: that is $O(n^3)$ done literally, or $O(n^2)$ with incremental checks, and both are far too slow at the limit. It is also easy to forget the modulo, since the count for an all-ones string grows quadratically and can overflow fixed-width integers. The reference solution instead counts substrings by their end position in a single pass.

## Approach

Every substring of only `1`s lies inside some maximal run of consecutive `1`s. Scan the string keeping `cur`, the length of the run of `1`s ending at the current position: reset `cur = 0` on `'0'`, otherwise increment it. When the current character is a `1`, every start position inside the current run gives a valid substring ending here, so there are exactly `cur` of them; add `cur` to the answer. Reduce modulo $10^9+7$ after each addition. A `'0'` ends every candidate substring, so it contributes nothing.

```text
ans = 0
cur = 0
for c in s:
    if c == '0':
        cur = 0
    else:
        cur += 1
        ans = (ans + cur) mod (10^9 + 7)
return ans
```

The invariant is that `cur` equals the length of the maximal all-ones run ending at the current position (and 0 if the character is `'0'`). The all-ones substrings ending at that position start at any of the `cur` positions of the run, and no others exist, so adding `cur` counts exactly them. Every substring has a unique end position, so no substring is counted twice and every one is counted once. For a run of length $k$ this sums to $k(k+1)/2$, as expected.

## Complexity

- **Time:** $O(n)$ - one pass, constant work per character.
- **Space:** $O(1)$ - only two counters.

## Edge cases

- All zeros: `cur` never increments, answer 0.
- All ones, length $n$: answer $n(n+1)/2$ modulo $10^9+7$.
- Leading or trailing zeros: they simply reset or never start a run.
- Alternating `101`: each `1` contributes 1, answer 2.
- Long runs can exceed 32-bit range, so the modulo is applied at every addition.
- `n = 1`: answer is 1 for `"1"`, 0 for `"0"`.
