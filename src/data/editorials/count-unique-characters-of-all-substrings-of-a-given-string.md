For every substring we count characters that appear exactly once, and we sum those counts. With $n \le 10^5$, there are $O(n^2)$ substrings - about $10^{10}$ - so enumerating them, even with an incremental count, is far too slow. The trap is to think in terms of substrings at all; the sum can be reorganized around occurrences.

## The key observation

The sum over substrings of the number of unique characters equals the number of pairs (substring, character that is unique in it) - a double count. Switch the order: for each occurrence of a character at position `p`, count the substrings in which that occurrence is the unique one of its character. Let `l` be the previous occurrence of the same character and `r` the next (sentinel -1 and n at the ends). A substring contains `p` and no other occurrence exactly when it starts in `l+1 .. p` and ends in `p .. r-1` - that is `(p - l)` choices for the start and `(r - p)` for the end. The product is that occurrence's contribution.

## Approach

Group the positions of each character into an ordered list. For each list, pad it with `-1` in front and `n` at the end. For every real position at index `i` of the padded list, add `(v[i] - v[i-1]) * (v[i+1] - v[i])` to the answer. Return the total.

```text
pos = { character: list of its indices }
ans = 0
for v in pos.values():
    v = [-1] + v + [n]
    for i in 1..len(v)-2:
        ans += (v[i] - v[i-1]) * (v[i+1] - v[i])
return ans
```

For a fixed occurrence, the interval of valid starts and ends is exactly as derived: a start at or before `l`, or an end at or after `r`, would include another occurrence of the same character, while a start after `p` or an end before `p` would omit this one. The sentinels make the first and last occurrences use the same formula as the middle ones. Every pair (substring, unique character in it) has exactly one responsible occurrence - the single occurrence of that character inside the substring - so summing contributions over occurrences counts each pair once, and the double count is exact.

## Complexity

- **Time:** $O(n)$ - each position appears in exactly one list and is processed once.
- **Space:** $O(n)$ for the position lists.

## Edge cases

- `"A"`: one occurrence, contribution `(0+1)(1-0) = 1`.
- `"AAAA"`: each occurrence contributes only its own single-character substring, total 4.
- `"ABA"`: 8 - the middle `B` contributes 4 and the two `A`s contribute 2 each.
- `"ABC"`: 10 - every substring consists of unique characters.
- Many distinct characters: at most 26 lists, still linear overall.
- The answer is guaranteed to fit in 32 bits; every contribution is positive, so a single product is bounded by the answer too.
