Given a list of lowercase strings, partition it into groups where two strings belong together exactly when one is a rearrangement of the other, and return the groups in any order. The constraints - up to $10^4$ strings of length up to 100 - rule out comparing strings pairwise, which is quadratic in the number of strings. The naive trap is grouping by testing each pair for anagram-ness; the right move is to compute a canonical key for each string and let a hash map do the grouping.

## Approach

Two strings are anagrams precisely when they contain the same multiset of characters. Sorting a string destroys order but keeps the multiset, so the sorted string is an exact fingerprint:

- Sort the characters of each string to get its key.
- Look the key up in a map from key to list of original strings; append the string to that list, creating the list if needed.
- Return the map's values.

```text
d = empty map
for s in strs:
    k = sort(characters of s) joined back into a string
    d[k].append(s)
return values of d
```

The key is sound (anagrams always agree) and complete (a shared key means identical multisets, hence anagrams). Since every string is appended to exactly one bucket, the buckets form a partition of the input, matching the required grouping exactly; the order of groups and of members inside a group is irrelevant to the answer.

A counting key - a 26-length vector of letter frequencies - gives the same partition in $O(L)$ per string instead of $O(L \log L)$, at the cost of a larger key; the sorted key is simpler and is what the reference uses.

## Complexity

- **Time:** $O(N \cdot L \log L)$ - sorting each of $N$ strings of length $L \le 100$, plus expected $O(NL)$ hashing.
- **Space:** $O(NL)$ for the map buckets and the returned groups.

## Edge cases

- Empty strings: all have key `""` and group together - `[""]` returns `[[""]]`.
- A single string: one group.
- No anagrams at all: each string becomes its own group.
- All strings anagrams: one group containing everything.
- Duplicate strings: both copies land in the same bucket, as they should.
