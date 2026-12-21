Check that every pair of adjacent digits in `s` differs by at most 2. The string has at most 100 characters, so a single pass suffices; the traps are comparing characters instead of digit values, and treating a difference of exactly 2 as a failure when the condition is "at most".

## Approach

Convert each character to its digit value with `int`, then check the absolute difference of every adjacent pair, returning false at the first violation. The reference expresses the same thing as `all(abs(x - y) <= 2 for x, y in pairwise(map(int, list(s))))`: `pairwise` yields exactly the adjacent pairs, and `all` short-circuits on the first failing pair just like an early return.

```text
for i in 0 .. len(s) - 2:
    if abs(int(s[i]) - int(s[i+1])) > 2:
        return false
return true
```

Correctness: the answer is a conjunction over the `n - 1` adjacent pairs `(s[i], s[i+1])`. The loop tests each pair exactly once, in order, and short-circuits on the first pair whose difference exceeds 2 - which is precisely when the conjunction is false. If the loop completes, every pair satisfied `abs difference <= 2`, which is exactly the required condition. No pair is checked twice and none is skipped, since the indices cover `0 .. n - 2` against `1 .. n - 1`.

## Complexity

- **Time:** `O(n)` - one pass over at most 100 characters.
- **Space:** `O(1)` beyond the input.

## Edge cases

- Length 2: the single pair decides the whole answer.
- A difference of exactly 2, as in `"13"`, passes; the bound is inclusive.
- `"09"` fails: the difference is 9.
- Repeated digits always pass, since the difference is 0.
- Leading zeros are fine; the string is digits, not a number, so no parsing of the whole string happens.