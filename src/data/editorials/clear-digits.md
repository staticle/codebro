Given a string of lowercase letters and digits, repeatedly delete the first digit together with the closest non-digit character to its left, and return what remains. The length is at most 100, so any simulation is fast; the trap is re-scanning the string after every deletion (quadratic and error-prone with index bookkeeping) instead of noticing what "closest non-digit to the left" really means.

## The key observation

At the moment a digit is the first remaining digit, every earlier digit has already been canceled, so the surviving characters to its left are exactly the ones we have kept so far. The closest non-digit among them is simply the last kept character. That is a stack top: a digit cancels the most recent surviving letter, a letter is appended.

## Approach

- Keep a stack of characters.
- Scan `s` left to right.
- On a digit, pop the stack: it removes the nearest surviving non-digit to the left.
- On a letter, push it.
- Join the stack and return it.

```text
stk = []
for c in s:
    if c is a digit:
        stk.pop()
    else:
        stk.push(c)
return join(stk)
```

The invariant is that after processing a prefix, the stack equals the fully reduced form of that prefix. A letter cannot be deleted by anything to its left, so appending it is correct. When the next digit arrives, all earlier digits in the prefix are already gone, which makes this digit the first one, and the stack top is the closest surviving non-digit to its left; popping removes exactly that pair. The remaining stack is therefore the reduced form of the longer prefix, and induction gives the result at the end. The input is guaranteed to allow deleting every digit, so a digit never finds the stack empty.

## Complexity

- **Time:** `O(n)` - each character is pushed or popped at most once.
- **Space:** `O(n)` for the stack in the worst case (all letters).

## Edge cases

- No digits: the string is returned unchanged.
- `"cb34"`: `3` pops `b`, `4` pops `c`, empty result.
- Interleaved: `"a1b2"` pops `a`, pushes `b`, pops `b`, empty result.
- Stack emptied midway: `"ab12"` reduces to empty and is fine because later letters can still be pushed.
- Digits nested between letters: `"abc12"` leaves `"a"`.
