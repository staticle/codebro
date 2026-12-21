Given a lowercase string `s`, a **duplicate removal** deletes two adjacent equal letters, and the process repeats until no such pair remains. The final string is unique, so the removal order does not matter - but the length can be $10^5$, and a naive implementation that splices out a pair and rescans is $O(n^2)$. Cascades make it worse than it looks: in `"abbbba"` every deletion exposes another pair. The reference avoids all rescanning by keeping the part of the string that is already fully reduced.

## Approach

Use the reduced prefix as a stack:

1. Start with an empty stack.
2. For each character `c` of `s`, compare it with the stack top.
3. If the top equals `c`, the two are an adjacent duplicate - pop the top and drop `c`.
4. Otherwise push `c`.
5. Join the stack to get the answer.

```text
stack = []
for c in s:
    if stack is not empty and stack.top == c:
        stack.pop()
    else:
        stack.push(c)
return stack joined into a string
```

The invariant is that after processing a prefix `p`, the stack holds the fully reduced form of `p`. The base case is the empty prefix and empty stack. For the step, the stack was irreducible, so appending `c` can only create a duplicate at the very end. If the top differs from `c`, none exists and the stack plus `c` is still irreducible. If the top equals `c`, those two cancel, and the remaining stack is irreducible again because removing the last element cannot create a new equal pair elsewhere - the rest had no adjacent equal pair.

What makes this equal to the final answer is uniqueness: the final string does not depend on the order of removals. Any two deletions that overlap must be the same letter triple `aaa`, and deleting either pair leaves the same single `a`, so the rewriting is locally confluent and therefore confluent. The stack computes the unique irreducible form, which is exactly what the problem asks for.

## Complexity

- **Time:** `O(n)` - each character is pushed at most once and popped at most once, so the loop does constant work per character overall.
- **Space:** `O(n)` - the stack can hold the whole string when there are no duplicates (and the output itself has length up to `n`).

## Edge cases

- A single character: no pair exists, returned unchanged.
- Everything cancels, e.g. `"aa"` or `"abbbba"`: the stack ends empty and the answer is `""`.
- No adjacent duplicates, e.g. `"abc"`: every character is pushed.
- Nested cascades such as `"abbaca"`: `bb` pops, then `aa` pops, leaving `"ca"`.
- `"azxxzy"`: `xx` pops and then `zz` becomes adjacent and pops, leaving `"ay"`.
- Repeated runs of odd length leave one copy, even length leave none - the stack handles both without special cases.
