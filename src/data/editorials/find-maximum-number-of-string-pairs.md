Every word has exactly two lowercase letters and all words are distinct, so the only partner a word can ever have is its exact reversal - and since reversals are unique too, that partner exists at most once. The task is therefore maximum matching in a graph that is already a disjoint union of single edges, never a general pairing problem. The naive traps are the double loop that pairs greedily by comparison and counts a word twice, and treating a palindrome like `"zz"` as pairable with itself; neither respects the `i < j` and at-most-one-pair rules.

## Approach

Scan left to right keeping a frequency map of the words already seen. For the current word `w`, every earlier occurrence of `reverse(w)` can be paired with it, so add `cnt[reverse(w)]` to the answer before recording `w`. Because the strings are distinct, each count is 0 or 1, and once a pair is counted neither word can pair again - each word has exactly one possible partner.

The Java and TypeScript references compress the word into a single integer key, `(first char) << 5 | (last char)`, and look up the reversed key `(last char) << 5 | (first char)`. That is only a map-key encoding: 26 squared possible keys, no algorithm change.

```text
cnt = empty map
ans = 0
for w in words:
    ans += cnt[reverse(w)]
    cnt[w] += 1
return ans
```

The invariant after processing a prefix is that `ans` equals the number of pairs fully inside the prefix and `cnt` holds one entry per word of the prefix. A new word `w` can only pair with an earlier word equal to `reverse(w)`, and each such earlier word is counted exactly once, when `w` arrives. Greedily pairing is optimal because neither member of a counted pair can ever participate in another pair: the partner of a two-letter word is determined by the word itself. Induction over the prefix gives the maximum, not just a feasible count.

## Complexity

- **Time:** `O(n * L)` with `L = 2` the fixed word length, hence `O(n)` - one map lookup and insert per word.
- **Space:** `O(n)` for the map, or `O(26^2)` with the encoded integer keys of the compiled references.

## Edge cases

- Palindrome words such as `"zz"`: `reverse(w) == w`, but the word is unique, so the lookup only sees earlier distinct words and never pairs it with itself.
- No reversal present: the answer stays 0.
- Both members present in either order: the later one counts the earlier one exactly once.
- Up to 50 distinct words: counts never exceed 1, which is why the simple lookup is enough.
- Input order does not affect the maximum; the streaming scan already finds it.
