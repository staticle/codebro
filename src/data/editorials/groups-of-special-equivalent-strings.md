Count the equivalence classes of words under swaps that exchange characters at even indices among themselves, or odd indices among themselves. Words are up to 20 letters and there are up to 1000 of them - small, but the trap is comparing sorted whole words. `"ab"` and `"ba"` sort identically, yet they are not equivalent: the even-position letter is `a` in one and `b` in the other, and a swap can never move a letter between parities. Simulating all reachable permutations is the other naive trap.

## The key observation

A move permutes the characters sitting on even indices, or the characters on odd indices; it never mixes the two classes. Conversely, adjacent transpositions within one class generate every permutation of that class, so two words are special-equivalent exactly when they have the same multiset of even-index letters and the same multiset of odd-index letters. Sorting each class gives a canonical signature. Since all words have the same length, the even part always has the same length (`ceil(L/2)`), so concatenating the two sorted parts is unambiguous.

## Approach

- Keep a set of signatures.
- For each word, split it into even-index and odd-index characters.
- Sort each part and concatenate them.
- Insert into the set; the answer is the set's size.

```text
seen = empty set
for word in words:
    even = sorted(word[0::2])
    odd = sorted(word[1::2])
    seen.add(even + odd)
return len(seen)
```

Moves preserve both parity multisets, so equivalent words share a signature. Conversely, if two words share a signature, the even letters are the same multiset and so are the odd letters; permuting within each parity transforms one word into the other, and such permutations are reachable by swaps. Hence signatures are exactly the equivalence classes, and counting distinct signatures counts the groups. Same length is what makes the concatenation injective: the split point is fixed at `ceil(L/2)`.

## Complexity

- **Time:** `O(W * L log L)` - sorting each word's two halves; at most 1000 * 20 log 20.
- **Space:** `O(W * L)` for the set of signatures in the worst case.

## Edge cases

- One word: one group.
- Length 1: the odd part is empty.
- All words identical: one group.
- Words that only swap a letter between parities are in different groups.
- Repeated letters are handled by sorting (multisets, not sets).
- Words of different lengths cannot occur; otherwise the fixed split would need a separator.
