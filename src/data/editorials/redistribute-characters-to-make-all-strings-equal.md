In one operation, move any character from a non-empty string to any position of another string. Can all strings be made equal? Because position is irrelevant and every character is freely movable, only the total multiset of characters matters. The naive traps are simulating moves or comparing sorted strings pairwise; total lengths alone are not enough, since characters must also be distributed evenly.

## Approach

Count every character across all words, let `n = len(words)`, and return `true` exactly when every count is divisible by `n`.

```text
makeEqual(words):
    cnt = counts of each character over all words
    n = len(words)
    for v in cnt.values():
        if v % n != 0:
            return false
    return true
```

If all `n` strings are equal, each character occurs the same number of times in each string, so its total count is that number times `n` - divisibility is necessary. Conversely, if every total count is divisible by `n`, aim for `count / n` copies of each character in every string. Since a character can be moved from any string to any position of any other, redistributing the surplus to the deficient strings is always possible, and every target string gets the same length (total length divided by `n`, an integer once all counts are divisible). So divisibility is also sufficient.

## Complexity

- **Time:** $O(T + 26)$ where $T$ is the total number of characters - one pass to count, one pass over the alphabet.
- **Space:** $O(26)$ for the counts.

## Edge cases

- `n = 1`: always true, nothing needs to change.
- A character whose total is 0: divisible, so absent letters are fine.
- `["ab", "a"]`: `b` appears once and `1 % 2 != 0`, so false.
- Unequal string lengths can still work, e.g. `["abc", "aabc", "bc"]` - the surplus `a` moves to the third string.
- All strings already identical: true.
