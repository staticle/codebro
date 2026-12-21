A substring is beautiful when it contains all five vowels and its letters are nondecreasing: some `a`s, then `e`s, then `i`s, then `o`s, then `u`s, each present at least once. Given a string of up to $5 \cdot 10^5$ vowels, find the longest beautiful substring.

The naive trap is to expand from every start position, or to run a sliding window with five counters but no ordering constraint. Both are easy to make quadratic or subtly wrong, because beauty is not just about counts - the order is fixed, so a beautiful substring has a very rigid shape.

## The key observation

Compress the string into runs: maximal blocks of one repeated character, each stored as `(character, length)`. A beautiful substring must use exactly five consecutive runs, spelling `a`, `e`, `i`, `o`, `u` - it can start inside an `a` run, cover whole middle runs, and end inside a `u` run. Conversely, the union of five consecutive runs spelling `aeiou` is beautiful. Since taking the whole first and last runs only adds more `a`s or `u`s, the best substring for such a block of runs is their entire union.

## Approach

Run-length encode `word` into a list of `(char, count)` pairs. Slide a window of five consecutive runs over the list; whenever the characters are exactly `a, e, i, o, u`, sum the five counts and keep the maximum. Return 0 if no such window exists.

```text
blocks = []
i = 0
while i < len(word):
    j = i
    while j < len(word) and word[j] == word[i]: j += 1
    blocks.append((word[i], j - i))
    i = j

ans = 0
for i in 0 .. len(blocks) - 5:
    if blocks[i:i+5].chars == "aeiou":
        ans = max(ans, sum of blocks[i:i+5].counts)
return ans
```

Any beautiful substring has nondecreasing letters and all five vowels, so its runs are exactly `a, e, i, o, u` in order, and it is contained in the union of those five runs, whose total length is at least the substring's. Conversely every qualifying five-run window yields a beautiful substring of exactly its total length. Therefore the maximum over qualifying windows is the answer, and 0 is correct when none exists.

## Complexity

- **Time:** $O(n)$ - one pass to encode, one pass over the runs.
- **Space:** $O(n)$ for the run list, which has at most $n$ runs.

## Edge cases

- A missing vowel (no `u`, for instance): answer 0.
- `word = "a"`: one run, no five-run window, returns 0.
- Several disjoint beautiful regions: the scan keeps the best.
- Very long runs: the sum can reach $5 \cdot 10^5$, within 32-bit, but the count arithmetic should match the language's integer type.
- The window must be exactly five runs; runs are maximal, so a sixth block of the same letter cannot occur.
