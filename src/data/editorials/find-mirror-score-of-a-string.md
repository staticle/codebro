A string of up to `10^5` lowercase letters is processed left to right. At each index `i`, if some earlier unmarked index `j` holds the mirror of `s[i]` (the alphabet reversed: `a <-> z`, `b <-> y`, ...), the closest such `j` and `i` are both marked and `i - j` is added to the score. Otherwise `i` stays unmarked for later characters. The naive trap is scanning backward from every `i` for the nearest unmarked mirror: on a string alternating `a` and `z` that is quadratic, and checking "unmarked" naively adds another factor.

## Approach

The unmarked indices of each character behave like a stack. Process left to right, keeping one stack per letter:

- Let `x = s[i]` and `y = mirror(x)`.
- If the stack for `y` is non-empty, its top is exactly the closest unmarked index `j < i` with the mirror character. Pop it, add `i - j` to the score, and do not push `i` - both indices are now marked.
- Otherwise, push `i` onto the stack for `x`.

```text
stacks = one empty stack per letter
ans = 0
for i, x in enumerate(s):
    y = mirror(x)
    if stacks[y] is not empty:
        j = stacks[y].pop()
        ans += i - j
    else:
        stacks[x].push(i)
return ans
```

The invariant is that just before step `i`, each stack contains precisely the unmarked indices of one character, in increasing order - so its top is the largest, hence closest to `i`. Marking only ever removes the top of one stack and never touches `i`, which preserves the invariant: a matched `i` is not pushed, and an unmatched `i` becomes the new closest unmarked index of its character. Since the process always pairs `i` with the closest available mirror, the stack top is exactly the `j` the rules demand, so the simulated score equals the real one.

## Complexity

- **Time:** `O(n)` - each index is pushed at most once and popped at most once.
- **Space:** `O(n)` for the stacks (26 of them), worst case when nothing matches.

## Edge cases

- No mirror pairs, e.g. `"abcdef"`: every index is pushed and the score is 0.
- A character is never its own mirror (26 letters), so equal characters never pair with each other.
- `"m"` and `"n"` mirror each other; a stack for one serves the other.
- Leftover unmarked indices at the end simply stay in their stacks.
- The score can exceed 32-bit range for long inputs, so fixed-width solutions should accumulate in 64 bits.
