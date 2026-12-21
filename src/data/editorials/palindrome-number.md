A palindrome reads the same in both directions. For an integer there are two immediate disqualifiers:

- **Negative numbers**: the minus sign exists only on the left, so `-121` reads `121-` backwards.
- **Numbers ending in zero** (except `0` itself): a palindrome cannot start with `0`, so `10` can never match `01`.

The follow-up asks for a solution without converting to a string. The string version is `O(digits)` time and space; the numeric version can do it in `O(1)` space by reversing digits.

## Approach

Reversing the whole number can overflow: `1_000_000_001` reverses to itself, but an intermediate value like `1_999_999_999` would exceed a 32-bit integer. The key observation is that we only need to compare the **first half with the reversed second half**. Stop as soon as the reversed part has at least as many digits as what is left:

```text
x = 1221
reversed = 0
x = 122, reversed = 1
x = 12,  reversed = 12   -> x == reversed  (even length)
```

```text
x = 12321
x = 1232, reversed = 1
x = 123,  reversed = 12
x = 12,   reversed = 123  -> x == reversed / 10  (odd length, middle digit ignored)
```

The loop condition `x > reversed` performs exactly this halving.

```text
if x < 0: return false
if x % 10 == 0 and x != 0: return false
reversed = 0
while x > reversed:
    reversed = reversed * 10 + x % 10
    x = x / 10
return x == reversed or x == reversed / 10
```

After the loop, `x` holds the untouched higher half and `reversed` the reversed lower half.

- Even number of digits: the halves are the same length, so the number is a palindrome exactly when they are equal.
- Odd number of digits: `reversed` gained one extra digit (the middle one), so dropping it with `/ 10` gives the correct comparison.

Digits are compared pairwise from the outside in, which is the definition of a palindrome. The early exits cover the two classes that can never be palindromes.

## Complexity

- **Time:** `O(log10 x)` - about half the digits are processed.
- **Space:** `O(1)`.

## Edge cases

- `x = 0`: `0 % 10 == 0` but the `x != 0` guard keeps it, and the loop is skipped; returns `true`.
- `x = 10`: rejected by the trailing-zero rule.
- `x = 1000021`: halves do not match, returns `false`.
- Single-digit positives: the loop runs once (`reversed = digit`, `x = 0`), and the odd-length comparison `x == reversed / 10` is `0 == 0`, so it returns `true`.
