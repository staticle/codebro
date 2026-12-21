Read the words of `s` and print them column by column: row $j$ is the $j$-th character of every word in order, with a space where a word is too short, and trailing spaces removed. The naive trap is to build each row padded to the longest word and forget the trim - `"TO BE OR NOT TO BE"` must end with `"   T"`, not `"   T  "`. Leading and interior spaces are meaningful and must be kept.

## Approach

1. Split `s` on spaces to get the words (exactly one space separates them, by the constraints).
2. Let `L` be the length of the longest word.
3. For each column `j` from 0 to `L-1`, build a string by appending `words[i][j]` when it exists, otherwise a space.
4. Trim trailing spaces from that row - the reference pops them from a list, or shortens the string.
5. Collect the rows in order.

```text
words = s.split()
L = max(len(w) for w in words)
ans = []
for j = 0 .. L-1:
    row = [w[j] if j < len(w) else ' ' for w in words]
    while row[-1] == ' ':
        row.pop()
    ans.append(join(row))
return ans
```

Row `j` contains exactly the `j`-th character of each word at the same index as the word, so vertical order and horizontal alignment are preserved. A word shorter than `j+1` contributes a space, which is exactly the empty cell. Removing trailing spaces changes nothing visible, because every character after the last non-space is blank, and the statement forbids them; no non-trailing space is removed. Every column with at least one character is emitted, so the output has exactly `L` rows.

## Complexity

- **Time:** `O(W · L)` - each of `L` rows scans all `W` words.
- **Space:** `O(W · L)` for the output, tiny for `|s| ≤ 200`.

## Edge cases

- Single word: its letters become one row each.
- Mixed lengths: `["A","BC"]` gives `"AB"` and `" C"` - note the preserved leading space.
- The last row often needs the trim, e.g. `"   T"` in the second example.
- A row is never all spaces: column `j` exists only because some word has a `j`-th character, which is non-space.
- Exactly one space between words makes splitting unambiguous.
