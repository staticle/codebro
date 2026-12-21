For each `i`, the first `i + 1` letters of `s` are shifted forward `shifts[i]` times, wrapping `z` to `a`. Return the final string. The length is up to $10^5$ and shifts up to $10^9$, so simulating every shift is quadratic and a running sum can reach $10^{14}$, beyond 32-bit.

The key is to stop thinking per operation and ask how many times each position is shifted: position `i` belongs to the prefix of every operation `j` with `j >= i`, so it receives the suffix sum `shifts[i] + shifts[i+1] + ... + shifts[n-1]`. Only that sum modulo 26 matters.

## Approach

Scan from right to left with a running total `t`:

1. Add `shifts[i]` to `t`.
2. Replace `s[i]` by the letter `t` positions after it: `(s[i] - 'a' + t) % 26`.
3. Move left.

Collect the characters in a mutable array and join at the end.

```text
t = 0
chars = list(s)
for i in n-1 down to 0:
    t += shifts[i]
    chars[i] = chr((ord(s[i]) - ord('a') + t) % 26 + ord('a'))
return join(chars)
```

By induction from the right: before processing `i`, `t` equals the sum of `shifts[i+1..n-1]`. After adding `shifts[i]`, `t` is the suffix sum from `i`, which is exactly the number of shift operations applied to position `i` - operation `j` shifts the first `j + 1` letters, and `i` is among them if and only if `j >= i`. Shifting by 26 is the identity on letters, so reducing modulo 26 changes nothing. Applying each position's total exactly once therefore produces the same string as applying all prefix operations in order.

## Complexity

- **Time:** $O(n)$ - one right-to-left pass.
- **Space:** $O(n)$ for the mutable character array (the returned string), $O(1)$ extra state.

## Edge cases

- Every shift a multiple of 26 - the string is unchanged.
- Huge shifts such as $10^9$ - the modulo keeps the arithmetic small.
- `n = 1` - the single letter is shifted by `shifts[0]`.
- Wrapping, `'z'` plus 1 - becomes `'a'`.
- All shifts zero - returns `s`.
