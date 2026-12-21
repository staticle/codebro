A bad pair is two adjacent characters that are the same letter in opposite cases; removing bad pairs repeatedly leaves a good string, and the result is guaranteed unique. With `|s| <= 100` even a quadratic rescan passes, but the clean solution is linear. The naive trap is rescanning the string after every deletion - and comparing letters case-insensitively instead of requiring the same letter in different cases (`"aA"` cancels, `"ab"` does not).

## The key observation

Removals only ever happen between characters that become adjacent. That is precisely the behavior of a stack: push each character, and pop when it forms a bad pair with the current top. A character can never cancel with something deeper while the top survives, so one left-to-right pass performs every forced cancellation.

## Approach

- Initialize an empty stack.
- For each character `c`, compare it with the top: the lowercase and uppercase forms of one letter differ by exactly 32 in ASCII.
- If the stack is non-empty and `abs(top - c) == 32`, pop; otherwise push `c`.
- Join the stack into the result string.

```text
stk = []
for c in s:
    if stk is empty or abs(ord(stk.top) - ord(c)) != 32:
        stk.push(c)
    else:
        stk.pop()
return join(stk)
```

Invariant: after processing a prefix, the stack holds that prefix's fully reduced form. Appending `c` can only create a bad pair with the current top, since everything below the top is separated from `c` by the top; if they cancel, the reduced form is the stack without the top, and otherwise `c` is appended. Induction over the prefix gives the reduced string at the end. The answer is unique by the problem statement, so this normal form is the required result. For letters, an ASCII difference of 32 means exactly the same letter in the other case, so the comparison is both necessary and sufficient.

## Complexity

- **Time:** `O(n)` - each character is pushed and popped at most once.
- **Space:** `O(n)` - the stack in the worst case.

## Edge cases

- Everything cancels, e.g. `"abBAcC"`: the result is the empty string, which is good.
- A single character: returned unchanged.
- Same-case neighbors (`"aa"`, `"AA"`) never cancel - the difference is 0, not 32.
- Non-adjacent pairs never cancel directly; they only meet after inner removals, which the stack handles.
- Cancellation order does not matter for the final string (guaranteed unique).
