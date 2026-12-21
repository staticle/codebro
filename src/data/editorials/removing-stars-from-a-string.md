A string contains lowercase letters and stars. Each star deletes itself and the closest surviving non-star character to its left; the input guarantees this is always possible, and the final string is unique. Return it. The naive trap is rescanning leftward for every star, which degrades to `O(n^2)` when stars keep deleting long-lived characters, while the delete-nearest-left pattern is exactly last-in-first-out.

## The key observation

"The closest non-star to the left" is simply the most recently kept character. A stack holds precisely those characters: a letter is pushed, and a star pops the top. No searching is needed, and each character is handled once. A scan that only counts stars would fail, because a star removes the nearest survivor, not the nearest original character - earlier stars may already have deleted it.

## Approach

- Keep a growable list `ans` (the stack).
- For each character `c` of `s`: if it is a star, remove the last element; otherwise append it.
- Join the remaining characters and return the result.

```text
ans = empty list
for c in s:
    if c == '*':
        ans.pop()
    else:
        ans.append(c)
return join(ans)
```

After processing any prefix, `ans` equals the result of applying all stars in that prefix to the letters seen so far. Letters are appended, and a star removes the last surviving letter - the closest non-star character to its left, since everything after it has not been processed yet. Because the operation is guaranteed possible, `pop` never runs on an empty stack. Formally the invariant is proved by induction on the prefix length: appending a letter matches one more character of the prefix result, and a star applies exactly one deletion to it. It carries over the whole string, so the final `ans` is the required result; uniqueness means any valid order of removals agrees with it.

## Complexity

- **Time:** `O(n)` - one pass, with `O(1)` amortized append and pop.
- **Space:** `O(n)` for the stack, which can hold every letter when there are no stars.

## Edge cases

- `"erase*****"`: every letter is popped, leaving the empty string.
- No stars: the string is returned unchanged.
- Consecutive stars: each pop removes the next survivor to the left.
- A star with letters after it: those letters are unaffected, which is why a stack (and not a single pass with a counter) is the right model.
- Single character `"l"` or `"c"`: no star, returned as is.
- Stars interleaved with letters, such as `"leet**cod*e"`: handled uniformly.
