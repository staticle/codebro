Every `*` deletes the smallest non-star character to its left (any one of them when tied), and we want the lexicographically smallest string that remains. The traps are deleting the leftmost smallest copy, and rescanning the prefix for each star, which is quadratic on inputs like `aaaa...****`. Scanning left to right with one stack of positions per letter makes each deletion at most 26 checks and picks the right copy for free.

## The key observation

When several copies of the smallest available letter exist, delete the rightmost one: it keeps an equal - and therefore minimal - letter earlier in the string, which can only help lexicographically. A stack per letter, holding positions in increasing order, pops exactly the rightmost occurrence.

## Approach

- `stacks[c]` holds the positions of letter `c` that have not been deleted.
- `removed[i]` marks characters to delete.
- On a letter: push its index onto its stack.
- On `*`: mark it removed, then scan `a..z`, pop the top index of the first non-empty stack, mark it removed, and stop.
- Finally concatenate the unremoved characters in order.

```text
g = 26 empty stacks
rem = [false] * n
for i, c in s:
    if c == '*':
        rem[i] = true
        for a in 'a'..'z':
            if g[a] is not empty:
                rem[g[a].pop()] = true
                break
    else:
        g[c].push(i)
return join(c for i, c in enumerate(s) if not rem[i])
```

Processing left to right means that when a `*` is handled, its stacks contain exactly the surviving characters to its left, so the popped letter is the smallest available - exactly the character the operation must delete - and the top of its stack is the rightmost copy. The only remaining choice is the tie-break: deleting the later of two equal copies leaves the earlier one in place, and comparing the two outcomes, the first position where they differ holds that earlier (smallest) letter in the version that deleted the later copy, so that version is never worse. Every star removes exactly one character, so after the scan the surviving characters are exactly the result, in their original order.

## Complexity

- **Time:** `O(26 n)` = `O(n)` - each character is pushed once, popped at most once, and each star scans at most 26 stacks.
- **Space:** `O(n)` - the stacks, the removal flags and the result.

## Edge cases

- No stars: the string is returned unchanged.
- A star with a single character to its left: that character is deleted.
- Many stars and many repeated letters: stacks pop the rightmost copies first, no index is reused.
- The input guarantees that every star has something to delete, so no stack scan comes up empty.
- The final order is the original order with deletions, never a reordering.
