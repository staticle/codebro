We are given `words` and `chars`, and a word is good when it can be spelled from `chars` using each character at most once per word - the pool is fresh for every word, not consumed across the list. Return the total length of all good words. The naive traps are treating `chars` as a global pool and draining it, or checking only that each letter of the word appears in `chars` (set inclusion) while ignoring how many copies are needed: `"hello"` needs two `l`s.

## Approach

- Count how many of each lowercase letter `chars` provides in a 26-slot array.
- For each word, count its letters in a fresh 26-slot array.
- The word is good when, for every letter, its count in the word is at most the count in `chars`.
- Add the word's length to the answer when that holds; otherwise discard it.

```text
available[26] = counts of chars
ans = 0
for w in words:
    need[26] = counts of letters in w
    if need[c] <= available[c] for every c:
        ans += len(w)
return ans
```

If `w` is formable, the copies of each letter it uses are distinct characters of `chars`, so its need can never exceed the supply - the check is necessary. Conversely, if `need[c] <= available[c]` for all `c`, we can assign each of the `need[c]` occurrences of `c` in `w` a different one of the `available[c]` copies; letters are independent, so all assignments together spell `w` - the check is sufficient. Summing lengths over exactly the formable words gives the requested total.

## Complexity

- **Time:** $O(|chars| + \sum |w| + 26 \cdot |words|)$, linear in the input size.
- **Space:** $O(1)$ - two fixed 26-entry arrays.

## Edge cases

- Repeated letters: `"tree"` against `"atach"` fails because two `e`s are needed but only one exists.
- Duplicates in `chars` allow repeated letters: `"aa"` is good against `"aba"`.
- A word longer than `chars` can never be good, and the count check rejects it.
- No good words at all returns 0.
- All letters are lowercase English, so plain arrays of size 26 suffice.
