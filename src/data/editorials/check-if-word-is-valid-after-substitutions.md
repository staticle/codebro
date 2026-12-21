Starting from the empty string, insert the block `abc` at any position, any number of times. Decide whether a given string over `a`, `b`, `c` can be produced this way; its length can be 20,000. The naive trap is searching insertion positions recursively - exponential - or checking only that the counts of `a`, `b` and `c` are equal. Counts are necessary but not sufficient: `aabbcc` has two of each letter yet contains no `abc` substring at all.

## The key observation

The operation is reversible. A string is valid exactly when repeatedly deleting a contiguous `abc` can bring it to the empty string. Deletion order does not matter: two occurrences of `abc` cannot properly overlap, because `abc` has no nonempty prefix that is also a suffix, so any two deletions are either disjoint or the same occurrence, and disjoint deletions commute. A stack that deletes a suffix `abc` whenever it appears therefore reaches the unique irreducible result in one pass.

## Approach

1. If the length is not divisible by 3, return false.
2. Keep a stack `t`. For each character `c`, push it.
3. If the last three characters are `abc`, pop all three.
4. Return whether `t` is empty at the end.

```text
isValid(s):
    if length(s) % 3 != 0:
        return false
    t = []
    for c in s:
        t.push(c)
        if length(t) >= 3 and last three of t == "abc":
            pop three characters
    return length(t) == 0
```

If the stack ends empty, read the pops backwards: each pop removed an `abc` that had just been assembled, so in reverse it is an insertion into the remaining string - a valid construction of `s`. Conversely, if `s` is valid, it reduces to empty by deletions. The stack performs deletions greedily, and its result is irreducible: the stack never contains `abc` anywhere. This holds by induction - after a push, any new occurrence must end at the last character, and such an occurrence is exactly a suffix `abc`, which is popped; older occurrences cannot appear. Because occurrences of `abc` cannot overlap, the rewrite system is confluent and every maximal deletion sequence ends at the same string. The empty string is irreducible, so the stack's irreducible result must also be empty.

## Complexity

- **Time:** `O(n)` - each character is pushed once and popped at most once.
- **Space:** `O(n)` for the stack in the worst case.

## Edge cases

- Length not a multiple of 3: rejected immediately.
- `"abc"`: true.
- `"aabbcc"`: false - equal counts, but there is no deletable block.
- `"abccba"`: false.
- `"abcabc"`: true - two independent insertions.
- Nested insertions such as `"aabcbc"`: true - the stack finds the inner blocks as they close.
