Every string in `words` has the same length, and each maps to its difference array: adjacent character codes subtracted. All strings share one difference array except a single odd one, and the task is to return that string. The classic trap is to compute the first word's difference array and compare everything against it - which fails exactly when the first word is the odd one out. Comparing only one position of the difference array is equally fragile.

## Approach

Group the words by their full difference tuple in a hash map. Because all but one word share the same tuple, exactly one group has size $1$; return the word in it. The grouping makes the odd word detectable no matter where it appears in the input.

```text
groups = empty map from tuple to list of words
for each word w in words:
    key = tuple(w[j+1] - w[j] for j = 0..len(w)-2)
    groups[key].append(w)
for each group in groups:
    if len(group) == 1:
        return group[0]
```

Two words have the same key exactly when their difference arrays are equal - the tuple is a faithful encoding, since each entry is the difference at one position. The input guarantees all words but one share a key, so the map holds one group of size $1$ and one group of size $n-1$ (possibly with repeated strings inside). The singleton group is the answer, and it is unique: if two words were odd, they would form either two singleton groups or one group of size two, contradicting the guarantee of exactly one exception.

## Complexity

- **Time:** $O(n \cdot L)$ - each word builds a key of length $L-1$ and is hashed once.
- **Space:** $O(n \cdot L)$ - the stored keys and words.

## Edge cases

- The odd word is the first element: grouping does not depend on order.
- Negative differences (a descending pair): tuples keep the sign, unlike characters.
- Strings of length `2`: the difference array has one entry, so grouping reduces to comparing that single number.
- Repeated words: duplicates land in the same group and cannot fake a singleton.
