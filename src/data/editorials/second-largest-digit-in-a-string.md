An alphanumeric string of at most 500 characters hides some digits, and the task is the second largest digit value that appears - counting distinct values, not occurrences - or `-1` when fewer than two distinct digits exist. Sorting the digits, or collecting them into a set and sorting that, works but does more than needed; the reference solution keeps two registers during a single pass.

## Approach

Maintain `a`, the largest digit seen so far, and `b`, the second largest, both starting at `-1` (no digit). For each character, when it is a digit with value $v$:

1. If $v > a$, the old maximum becomes the runner-up: `a, b = v, a`.
2. Otherwise, if $b < v < a$, the digit fits strictly between the two registers, so `b = v`.
3. Anything else - $v = a$ (a duplicate of the maximum) or $v \le b$ - changes nothing.

The strict inequalities are what make duplicates harmless: a second `9` never becomes the "second largest" while `a = 9`.

```text
a = b = -1
for c in s:
    if c is a digit:
        v = numeric value of c
        if v > a:
            a, b = v, a
        else if b < v < a:
            b = v
return b
```

The invariant is that after each character, `a` is the largest digit seen and `b` is the second largest distinct digit seen, or `-1` when there is none. It holds initially, and each branch preserves it: a new maximum demotes the previous maximum, a value between the registers becomes the runner-up, and every other value is already represented. At the end `b` is exactly the second largest distinct digit in the string, or `-1`.

## Complexity

- **Time:** $O(n)$ - one pass over the string, constant work per character.
- **Space:** $O(1)$ - two integer registers.

## Edge cases

- No digits at all: `a = b = -1`, returns `-1`.
- One distinct digit repeated, like `"abc1111"`: `a = 1`, `b` stays `-1`.
- Exactly two distinct digits: the smaller one is returned, even when it is `0` (`"1a0"` gives `0`).
- Digits in arbitrary order: the registers keep the top two regardless of position.
- Letters interleaved with digits: ignored by the digit check.
