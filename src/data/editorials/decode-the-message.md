We are given a cipher key and an encoded message. The order in which the 26 lowercase letters first appear in the key defines a substitution table: the first new letter maps to `a`, the second to `b`, and so on, while spaces map to themselves. Both strings are at most 2000 characters and the key is guaranteed to contain every letter at least once, so the table is always complete. The naive trap is rescanning the key for every character of the message - `key.indexOf(c)` inside the message loop - which is `O(|message| * |key|)` and turns a linear task into millions of comparisons. The mapping depends only on the key, so it should be built once and then used as a lookup.

## The key observation

A letter's translation is decided by its first appearance in the key. Walking the key left to right, each distinct non-space character is exactly the next entry of the substitution table, so a single pass assigning consecutive alphabet letters to unseen characters builds the whole map. Decoding afterwards is one dictionary lookup per message character.

## Approach

- Walk `key` left to right with a map `d` and the next unused letter, starting at `'a'`.
- Skip a character if it is a space or already present in `d`; otherwise set `d[c] = next` and advance `next`.
- Set `d[' '] = ' '` so spaces pass through unchanged.
- Build the answer by translating every character of `message` through `d` and joining the results.

```text
d = empty map
next = 'a'
for c in key:
    if c == ' ' or c in d:
        continue
    d[c] = next
    next = next + 1
d[' '] = ' '

ans = ""
for c in message:
    ans = ans + d[c]
return ans
```

The invariant is that after processing a prefix of the key, `d` maps exactly the distinct non-space characters seen so far, in first-appearance order, to the first `|d|` letters of the alphabet. Skipping duplicates preserves that order, and skipping spaces keeps them out of the table. Because the key contains all 26 letters, the finished map is a total bijection from letters to letters, so every lookup in the message is defined and agrees with the substitution table described in the statement. Spaces are handled explicitly on both sides, so they are copied rather than translated.

## Complexity

- **Time:** `O(|key| + |message|)` - one pass over each string.
- **Space:** `O(1)` - the map holds at most 27 entries.

## Edge cases

- Repeated letters in the key: only the first occurrence assigns a position.
- Spaces in the key: ignored when building the table.
- Spaces in the message: copied through unchanged.
- A message using every letter: each lookup is still constant time.
- The shortest key (26 characters, one of each letter): the table is the identity on that ordering.
- Single-character message: returns that character's translation.
