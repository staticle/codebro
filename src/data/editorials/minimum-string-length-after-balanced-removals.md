Repeatedly delete any substring containing equally many `'a'`s and `'b'`s, concatenating the survivors, and minimize the final length. Simulating removals is a trap: there are exponentially many substrings to choose, yet the reference ignores the string's shape entirely and answers from two counts.

## Approach

Map each character to `+1` for `'a'` and `-1` for `'b'`. Any balanced substring sums to zero, so every removal preserves the total difference `#a - #b`; the reference simply returns `abs(count(a) - count(b))`.

```text
a = count of 'a' in s
b = len(s) - a
return abs(a - b)
```

Two facts make the count exact. First, the lower bound: the difference is invariant, and a string of length `L` has `|a - b| <= L`, so nothing shorter than `|a - b|` is reachable. Second, the bound is attainable: whenever the string still contains both letters, some balanced substring exists - if a prefix has equal counts, take it; otherwise the running difference never changes sign and must flip between adjacent positions somewhere, and that adjacent `"ab"` or `"ba"` pair is balanced. Removing it keeps the difference and shrinks the string, so repeating this empties out the minority letter and leaves exactly the majority ones, of length `|a - b|`. The invariant across removals is the preserved difference together with the shrinking length, which pins the minimum.

## Complexity

- **Time:** `O(n)` - a single count.
- **Space:** `O(1)`.

## Edge cases

- All characters equal: the answer is the full length `n`.
- Equal counts of `'a'` and `'b'`: the whole string is one balanced substring, giving `0`.
- `n = 1`: no balanced substring exists, answer `1`.
- Removed substrings need not be adjacent to anything; pairs anywhere in the string count.
- The order of removals never matters - only the initial counts do.