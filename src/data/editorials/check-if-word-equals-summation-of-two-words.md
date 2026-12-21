Three strings made only of `'a'` through `'j'` are given. Each letter is worth its alphabet position counted from zero (`'a'` is 0, `'j'` is 9), and a string's numerical value is obtained by concatenating those digit values and reading the result as a decimal integer - `"acb"` becomes `"021"`, which is 21. The question is whether the numerical value of `firstWord` plus that of `secondWord` equals the numerical value of `targetWord`.

The naive trap is to build the digit string for each word, call a parser, and compare. That works, but it allocates three intermediate strings and invites leading-zero bugs: `"aaa"` maps to `"000"`, which parses to 0 only because the parser tolerates leading zeros. Since the values are just decimal numbers being built digit by digit, there is no reason to materialize them as strings at all.

## Approach

The reference defines one helper that folds a word into an integer in a single pass. It starts with `ans = 0` and, for each character, computes its letter value `c - 'a'` and performs `ans = ans * 10 + value`. Multiplying by ten shifts the digits already accumulated one place left, and adding the new digit appends it - exactly the concatenate-then-parse definition, with leading zeros absorbed automatically because `0 * 10 + 0` is still 0.

The answer is then the direct comparison `f(firstWord) + f(secondWord) == f(targetWord)`. With lengths capped at 8, each value is below $10^8$, so ordinary integers are more than enough.

```text
f(s):
    ans = 0
    for c in s:
        ans = ans * 10 + (c - 'a')
    return ans

return f(firstWord) + f(secondWord) == f(targetWord)
```

After the loop has consumed a prefix of length $k$, `ans` is the decimal number whose digits are the letter values of that prefix. This is an induction: the empty prefix gives 0, and appending a letter of value $d$ turns the number $v$ into $10v + d$, which is precisely the concatenation of $d$ after $v$'s digits. At the end of the word, `ans` is therefore the numerical value as defined. The helper is applied to all three words, so the final equality is exactly the required condition.

## Complexity

- **Time:** $O(L)$, where $L$ is the total length of the three words - each character is visited once.
- **Space:** $O(1)$ beyond the input - a single integer per call.

## Edge cases

- A word made only of `'a'` has value 0, so `"aaa"` and `"a"` both contribute nothing.
- Leading zeros are not special: `"ab"` and `"b"` both evaluate to 1.
- The three words may have different lengths; only the values are compared.
- The maximum value fits comfortably in a 32-bit integer, so no overflow handling is needed.
- The reference never builds the intermediate digit strings, so there is no empty-string parse to worry about.
