The score of a string is the sum of the absolute differences between the ASCII values of adjacent characters. With length at most 100 this is as small as problems get, so the naive trap is not performance but precision: comparing every pair instead of adjacent ones (an `O(n^2)` double count), dropping the absolute value, or mixing up characters and indices. A signed sum without `abs` telescopes to `s[last] - s[first]` and is dramatically wrong.

## Approach

Single pass over the string: for each `i` from 1 to `n-1`, add `abs(ord(s[i]) - ord(s[i-1]))`. The Python reference expresses exactly this with `pairwise(map(ord, s))`, while the C++ and Java references index characters directly, relying on their character types being integer code units.

```text
ans = 0
for i in 1 .. n-1:
    ans += abs(s[i] - s[i-1])
return ans
```

The loop visits every adjacent pair exactly once - pair `(i-1, i)` at iteration `i` - and the problem's definition is precisely the sum of `|ASCII(s[i]) - ASCII(s[i-1])|` over those pairs. Since addition is commutative and associative, the order of accumulation does not matter, and an induction on the prefix shows the accumulator after iteration `i` equals the score of the prefix `s[0..i]`. When the loop ends the accumulator is the score of the whole string.

## Complexity

- **Time:** `O(n)` - one comparison per adjacent pair.
- **Space:** `O(1)` - a single accumulator (the `pairwise` iterator in the Python reference is lazy).

## Edge cases

- Minimum length 2: exactly one term is added.
- All characters equal, like `"aaa"`: every difference is zero, so the score is `0`.
- `"az"`: `|97 - 122| = 25`, and `"zaz"` gives `25 + 25 = 50`.
- Lowercase letters only, so values lie in `97..122` and each term is at most 25; the total is at most `25 * 99`, far inside a 32-bit integer.
- The sign of the difference never matters because of the absolute value; swapping the operands is harmless.
- Character arithmetic is on code units, which for ASCII lowercase letters equals the ASCII value in every supported language.
