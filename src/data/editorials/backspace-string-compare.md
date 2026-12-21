Two strings are typed into empty text editors where `#` is a backspace. Return whether the resulting texts are equal. Backspacing an empty editor does nothing.

The obvious solution builds both final strings with stacks - $O(n)$ time but $O(n)$ extra space - and the follow-up asks for $O(1)$ space. The trap is comparing left to right: a `#` deletes the character before it, so a character can be cancelled by a `#` that appears later. Reading from the right fixes this: every `#` we meet invalidates exactly one upcoming non-`#` character to its left.

## Approach

Use two pointers `i` and `j` at the ends of `s` and `t`, plus skip counters. Repeat while either pointer is valid:

1. Scan `s` leftwards: on `#` increment `skip1`; on another character with `skip1 > 0` decrement `skip1` and keep moving; otherwise stop - this is the next surviving character.
2. Do the same for `t` with `skip2`.
3. If both pointers stopped on a character, compare them; a mismatch means false.
4. If exactly one stopped on a character, one text has an extra surviving character: false.
5. Otherwise move both pointers one step left and continue.

If the loop finishes, both texts are exhausted together: true.

```text
i = len(s)-1; j = len(t)-1; skip1 = skip2 = 0
while i >= 0 or j >= 0:
    while i >= 0:
        if s[i] == '#': skip1 += 1; i -= 1
        elif skip1 > 0: skip1 -= 1; i -= 1
        else: break
    while j >= 0:
        if t[j] == '#': skip2 += 1; j -= 1
        elif skip2 > 0: skip2 -= 1; j -= 1
        else: break
    if i >= 0 and j >= 0:
        if s[i] != t[j]: return false
    elif i >= 0 or j >= 0:
        return false
    i -= 1; j -= 1
return true
```

After each scan, `skip1` counts the backspace characters seen to the right of `i` that have not yet consumed a character, and `i` points at the first character that survives them, or `-1` if none does. This is exactly the reduction process applied to the suffix, so the next surviving characters of the two strings are compared in order, from the end. If they ever differ, the final strings differ at that position. If one side is exhausted while the other is not, the final strings have different lengths. If both are exhausted, every surviving character matched, so the strings are equal.

## Complexity

- **Time:** $O(|s| + |t|)$ - each pointer moves left at most once per character.
- **Space:** $O(1)$ - two indices and two counters.

## Edge cases

- `s = "ab##", t = "c#d#"` - both become empty, true.
- All `#` characters - both empty, true.
- `s = "a#", t = ""` - both empty, true.
- Leading backspaces on an already empty editor - ignored, so `"##a"` becomes `"a"`.
- `s = "a#c", t = "b"` - `"c"` versus `"b"`, false.
- No `#` in either string - degenerates to a plain comparison.
