For every ordered pair of distinct words, decide whether `words[i] + words[j]` is a palindrome. There are up to 5000 words of length up to 300. The naive trap is concatenating and checking every ordered pair, which is $O(n^2 L)$ and hopeless at this scale.

## Approach

Index words by value in a hash map, then let each word pair with others at every possible split. For a word `w` and a split point `j`, write `w = a + b` with `a = w[:j]` and `b = w[j:]`. A concatenation involving `w` can be a palindrome in two ways:

- `b` is a palindrome and `reverse(a)` is another word: emit `[i, idx(reverse(a))]`, because `reverse(a) + a + b` is a palindrome.
- `j > 0`, `a` is a palindrome and `reverse(b)` is another word: emit `[idx(reverse(b)), i]`, because `a + b + reverse(b)` is a palindrome.

The guard `idx != i` is needed in both cases because a word can be its own reverse partner only if it is empty, and pairs must be distinct.

```text
d = { word: index }
ans = []
for i, w in enumerate(words):
    for j in 0..len(w):
        a, b = w[:j], w[j:]
        ra, rb = reverse(a), reverse(b)
        if ra in d and d[ra] != i and b == rb:
            ans.append([i, d[ra]])
        if j > 0 and rb in d and d[rb] != i and a == ra:
            ans.append([d[rb], i])
return ans
```

Every emitted pair is a palindrome by the two identities above. For completeness, take any palindrome pair `(i, j)` and let `w = words[i]`, `v = words[j]`. If `|w| >= |v|`, split `w` at `|v|`. In `w + v`, the first `|v|` characters must equal `reverse(v)`, so `a = reverse(v)` exists in the map, and the remaining middle `b` must be a palindrome - case one emits `[i, j]`. If `|v| > |w|`, the symmetric split of `w` at `|w|` puts the extra palindromic prefix of `v` in `b`, and case two emits `[i, j]`. Each ordered pair is produced exactly once because the split point is determined by the shorter word's length.

## Complexity

- **Time:** `O(\sum L_i^2)` - for each word of length `L`, `L + 1` splits each slice and reverse `O(L)` text. With `L <= 300` this fits comfortably.
- **Space:** `O(\sum L_i)` - the hash map of words plus the output.

## Edge cases

- The empty word pairs with every palindromic word in both directions.
- At most one empty word exists, since words are unique.
- A single word yields no pairs: `i != j` is required.
- Words that are reverses of each other appear in both orders.
- Duplicate words cannot occur by the constraints, so the map is lossless.
