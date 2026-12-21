Given a string `s` and a character `letter`, return the percentage of characters in `s` that equal `letter`, rounded down to a whole percent. With `s` at most 100 characters this is not a performance problem; the traps are numeric. Dividing first (`count / len`) throws the fraction away, so the multiplication must come first, and doing the arithmetic in floating point before truncating can disagree with an exact floor near integer boundaries. The reference avoids all of it with one exact integer expression: `s.count(letter) * 100 // len(s)`.

## Approach

1. Count how many characters of `s` equal `letter` (`str.count` does this in a single scan).
2. Multiply the count by 100.
3. Floor-divide by the length of `s`.

The order matters: `count * 100 // len` computes $\lfloor 100 \cdot count / len \rfloor$, exactly the required floor percentage. Writing `count // len * 100` instead would truncate to 0 whenever `count < len`. The Java version spells the same arithmetic out with a counting loop and `cnt * 100 / s.length()`, which is also floor division for non-negative integers.

```text
cnt = number of characters of s equal to letter
return (cnt * 100) // len(s)
```

Correctness: `cnt` is exactly the number of matching characters, so the true percentage is $100 \cdot cnt / len(s)$. Integer division of non-negative operands returns the floor of that quotient, which is precisely "rounded down to the nearest whole percent". No intermediate value exceeds 10000, and the result always lies in $[0, 100]$.

## Complexity

- **Time:** `O(n)` - one scan of `s` to count the matches.
- **Space:** `O(1)` - one counter; the versions without a built-in count use a single integer.

## Edge cases

- `letter` does not occur: the count is 0 and the result is 0.
- Every character matches, e.g. `s = "jjjj"`, `letter = "j"`: 100.
- Single-character `s`: either 0 or 100.
- Rounding down: `s = "foobar"`, `letter = "o"` gives $200/6 = 33.33$, returned as 33.
- Case sensitivity: `"A"` and `"a"` are different characters and are never conflated.
