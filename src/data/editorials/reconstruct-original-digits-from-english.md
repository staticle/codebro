`s` is a shuffled concatenation of the English words for some digits `0`-`9`, possibly with repeats, and we must return the digits in ascending order. The length goes up to $10^5$. The naive trap is to search over ways to remove digit words - a backtracking permutation over `"one"`, `"nine"`, `"seven"` and friends - which explodes because many words share letters. What makes the problem easy is that a few letters belong to exactly one digit word.

## The key observation

The letters `z`, `w`, `u`, `x` and `g` each appear in exactly one digit word: `zero`, `two`, `four`, `six`, `eight`. Their counts in `s` therefore give those five digit counts directly. Once those are known, the remaining digits are isolated by subtraction, because every other letter is shared by a known set of words:

| letter | appears in |
| --- | --- |
| `h` | three, eight |
| `f` | five, four |
| `s` | seven, six |
| `o` | one, zero, two, four |
| `i` | nine, five, six, eight |

## Approach

Count the letters of `s`, then:

- `d0 = count(z)`, `d2 = count(w)`, `d4 = count(u)`, `d6 = count(x)`, `d8 = count(g)`;
- `d3 = count(h) - d8`, `d5 = count(f) - d4`, `d7 = count(s) - d6`;
- `d1 = count(o) - d0 - d2 - d4`, `d9 = count(i) - d5 - d6 - d8`.

Finally emit `str(i)` repeated `d[i]` times for `i` from 0 to 9. Because `s` is guaranteed to be valid, every subtraction ends non-negative and every count is exact.

```text
count = frequency of each letter in s
d = array of 10 zeros
d[0] = count['z']; d[2] = count['w']; d[4] = count['u']
d[6] = count['x']; d[8] = count['g']
d[3] = count['h'] - d[8]
d[5] = count['f'] - d[4]
d[7] = count['s'] - d[6]
d[1] = count['o'] - d[0] - d[2] - d[4]
d[9] = count['i'] - d[5] - d[6] - d[8]
return concatenation of str(i) repeated d[i], for i = 0 .. 9
```

By induction on the order above: when `d[k]` is assigned, every already-known word containing that letter has been subtracted, and no unknown word contains it - the table lists all words for each letter. So the leftover count is exactly the number of occurrences of digit `k`. The final loop writes each digit in ascending order, which is the requested order.

## Complexity

- **Time:** $O(n)$ - one pass to count, constant work per digit.
- **Space:** $O(1)$ - a fixed 26-letter table and 10 digit counts.

## Edge cases

- Repeated digits: `"zerozero"` gives `"00"`.
- A digit that never appears simply has count 0 and is skipped.
- The words are shuffled, so order in `s` is irrelevant.
- A single digit word, e.g. `"fviefuro"` gives `"45"`.
- Invalid input never occurs, so the code does not guard against negative counts.
