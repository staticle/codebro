We must repeatedly delete the leftmost adjacent pair of letters that are consecutive in the circular alphabet, then return what survives. The string can have 10^5 characters and every deletion can create a fresh pair at the seam, so rescanning after each deletion is quadratic. Leftmost order matters: `"abc"` becomes `"c"` (delete `ab`) and never `"a"` (delete `bc`), so the solution must reproduce that exact order.

## The key observation

Scan left to right with a stack that holds an irreducible string - one with no adjacent consecutive pair inside it. When the next character c arrives, the only new adjacent pair is (stack top, c). If that pair is removable it is the leftmost removable pair of the whole current string: everything before it is irreducible and everything after c starts later. Removing it is exactly what the leftmost strategy does next. If the pair is not removable, push c and the stack stays irreducible.

## Approach

- Keep an empty stack of characters.
- For each c in s, compare it with the stack top: `a` and `z` are neighbors in the circular alphabet, so the pair is consecutive when `abs(top - c)` is 1 or 25.
- If consecutive, pop the top; otherwise push c.
- Join the stack into the answer.

```text
stk = []
for c in s:
    if stk not empty and abs(c - stk.top) in (1, 25):
        stk.pop()
    else:
        stk.push(c)
return join(stk)
```

The invariant is that after reading a prefix, the stack is exactly the string produced by applying leftmost removals to that prefix, and it contains no removable pair. Appending c can only add one candidate pair, at the top; if it is removable it is the leftmost removable pair of the whole string, so popping matches the next step of the leftmost process, and the same argument applies again to the new top. If it is not removable, no leftmost removal touches the prefix and pushing is correct. By induction over the characters the stack executes the same removal sequence as the process, and when the input is exhausted the stack is irreducible - the final answer.

## Complexity

- **Time:** O(n) - each character is pushed at most once and popped at most once.
- **Space:** O(n) for the stack in the worst case.

## Edge cases

- `"az"`: the alphabet is circular, so it reduces to the empty string.
- Empty result: everything pairs away, e.g. `"ab"`.
- `"abc"`: returns `"c"` - only the leftmost pair `ab` is removed.
- No removable pair: the string is returned unchanged.
- Odd length: at least one character always survives.
