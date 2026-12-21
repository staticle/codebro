We must keep every distinct letter exactly once, preserve the relative order of the kept letters, and make the result lexicographically smallest. Dropping duplicates is easy; the difficulty is that keeping an earlier copy of a letter may block a smaller letter that appears later. For example, `bcabc` should become `abc`, not `bca`, even though `b` appears first. The key fact is that a letter can be discarded from the current prefix only if it appears again later.

## Approach

Precompute the last occurrence of each character. Walk the string left to right, maintaining a stack of chosen letters and a set (or 26-bit mask) of letters already in the stack.

- If the current letter is already chosen, skip it - keeping the earliest copy never hurts order or lexicographic value when a later copy exists.
- Otherwise, while the stack is nonempty, its top is greater than the current letter, and the top occurs again later, pop it and unmark it. The popped letter can be re-added at its later occurrence, and putting the smaller current letter first improves the result.
- Push the current letter and mark it.

The stack at the end is the answer.

```text
last[c] = last index of c for every c
stk = []
used = empty set
for i, c in s:
    if c in used: continue
    while stk and stk.top > c and last[stk.top] > i:
        used.remove(stk.pop())
    stk.push(c)
    used.add(c)
return join(stk)
```

The invariant is that after processing a prefix, the stack is the lexicographically smallest sequence of distinct letters that can still be extended to include every remaining letter, using only characters from the prefix. Popping is safe exactly when the top appears later, so completeness is preserved, and it is beneficial because the smaller current letter comes earlier. When the top cannot be popped, no smaller arrangement is possible without losing that letter forever. Skipping already-used letters keeps the "once" property, and since every letter's last occurrence is eventually processed, all distinct letters end up in the stack. Therefore the final stack is both valid and minimal.

## Complexity

- **Time:** `O(n)` - each character is pushed and popped at most once.
- **Space:** `O(1)` beyond the input for the 26-letter alphabet (the stack, mask and last-occurrence array are all bounded by 26); `O(n)` if the last-occurrence map is counted per character.

## Edge cases

- `"a"`: the stack is `[a]`.
- `"aaaa"`: only the first copy is kept, result `"a"`.
- Already distinct and sorted, `"abc"`: nothing is ever popped.
- Reverse sorted, `"cba"`: each new letter is smaller but no earlier letter reappears, so nothing can be popped and the result stays `"cba"`.
- `"cbacdcbc"`: the result is `"acdb"`.
- Long strings with many repeats: the linear bound holds because a letter enters the stack once and leaves at most once.
