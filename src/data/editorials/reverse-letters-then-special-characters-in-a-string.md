You must reverse the lowercase letters of a string among the positions they already occupy, then reverse the special characters among their positions. The string is at most 100 characters long. The trap here is not performance but bookkeeping: reversing the whole string in place with two pointers scrambles the two classes together, and "putting them back" requires untangling which character belongs to which slot.

## The key observation

The two operations are independent: letters may only fill the original letter slots, specials only the original special slots. If you collect each class in a buffer and then refill the slots while popping from the end of the buffer, each class is reversed for free - no pointers, no swap loop.

## Approach

1. Scan `s` once, pushing letters onto list `a` and special characters onto list `b`, both in original order.
2. Scan `s` again; at each letter slot take `a.pop()` (last in, first out = reversed), at each special slot take `b.pop()`.
3. Return the rebuilt string.

```text
a = []; b = []
for c in s:
    (a if is_letter(c) else b).append(c)
return join(pop(a) if is_letter(c) else pop(b) for c in s)
```

Popping from the end of a list yields its elements in reverse collection order, so the `j`-th letter slot receives the `j`-th letter counted from the back of `a` - exactly what "reverse the letters in place" means. Every pop consumes one element of the matching class, and the number of letter slots equals `len(a)` by construction, so no buffer can underflow. Because the two reversals write to disjoint slot sets, performing them "in order" or simultaneously produces the same result; the reference exploits this by interleaving both pops in a single pass. The C++ and Go versions use the same collect-then-pop structure over the raw byte string.

## Complexity

- **Time:** $O(|s|)$ - two linear passes.
- **Space:** $O(|s|)$ for the two buffers; the C++/Go references reuse the string's own bytes.

## Edge cases

- No letters, or no specials: one buffer stays empty and the other reversal still runs.
- All letters or all specials: one buffer holds everything, the other is unused.
- Length-1 string: identity.
- Arbitrary interleaving: `")ebc#da@f("` becomes `"(fad@cb#e)"` - the letters `['e','b','c','d','a','f']` reverse to `['f','a','d','c','b','e']` and the specials `[')', '#', '@', '(']` reverse to `['(', '@', '#', ')']`.