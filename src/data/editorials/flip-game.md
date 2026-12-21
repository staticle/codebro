Given a string of `'+'` and `'-'`, one move flips two consecutive `"++"` into `"--"`. You must return every state reachable in exactly one valid move, in any order, and an empty list when no move exists. The string can be 500 characters long, so there can be up to 499 candidate moves; the naive trap is to mutate a shared string and forget to restore it, or to rebuild each result from scratch without noticing that all candidates share the same original.

## Approach

Scan every adjacent pair `i, i + 1`. Whenever both characters are `'+'`, this position is a legal move: flip both to `'-'`, snapshot the resulting string, then flip them back to `'+'` so the next candidate is evaluated against the unchanged original. The reference does this on a mutable character array and joins a new string for each snapshot.

```text
s = characters of currentState
ans = []
for i from 0 to n - 2:
    if s[i] == '+' and s[i+1] == '+':
        s[i] = s[i+1] = '-'
        ans.append(join(s))
        s[i] = s[i+1] = '+'
return ans
```

Each move is uniquely identified by the index where it happens: flipping a pair at `i` and one at `j != i` yields different strings - if `j > i`, position `i` changed in the first result but not in the second, and if `j < i`, position `j` changed in the second but not in the first. Every legal pair is visited once by the loop, so the list contains exactly all one-move outcomes, with no misses and no duplicates. Restoring the two characters after each snapshot keeps the invariant that `s` equals the input at the top of every iteration.

## Complexity

- **Time:** `O(n^2)` - up to `n - 1` candidate moves, each costing `O(n)` to build the result string.
- **Space:** `O(n)` working space for the character array; `O(n^2)` in the worst case counting the returned strings (at most `n - 1` strings of length `n`).

## Edge cases

- A single character: no adjacent pair exists, so the answer is `[]`.
- No `"++"` anywhere: `[]`.
- `"++++"`: three results, `"--++"`, `"+--+"`, `"++--"`.
- An already `'-'` character simply never participates in a move.
