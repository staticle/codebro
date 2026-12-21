Delete exactly one character from `word` so that every letter that remains occurs equally often. Return whether that is possible. The string can be long, but there are only 26 letters, so everything hinges on the multiset of frequencies. The naive trap is to inspect only the most or least frequent letter - the letter to remove can be any of them - and to forget that deleting the last copy of a letter makes it disappear rather than leaving a count of zero.

## The key observation

Removing one occurrence of letter `c` changes exactly one count: `cnt[c]` drops by one. A configuration is valid when all counts that are non-zero are equal; counts of zero mean the letter is gone and impose no condition. So the whole problem is: is there a letter whose decrement makes the non-zero counts uniform?

## Approach

Count the letters, then try every letter that is present. Decrement its count, test whether the non-zero counts are all equal, restore the count on failure, and return true if any letter passes. The reference implements the test as `len(set(non-zero counts)) == 1`.

```text
cnt = frequencies of letters in word
for c in letters with cnt[c] > 0:
    cnt[c] -= 1
    if all non-zero counts are equal:
        return true
    cnt[c] += 1
return false
```

If some deletion of `c` works, the loop tests `c` and observes uniform non-zero counts, so it returns true. If the loop returns true for `c`, deleting one occurrence of `c` produces exactly the tested multiset, so the remaining letters have equal frequencies. If no letter passes, no single deletion can work. Ignoring zero counts is essential: the deleted letter may vanish entirely, and a zero must not be compared against positive counts.

## Complexity

- **Time:** $O(n + 26 \cdot 26) = O(n)$ - one counting pass and at most 26 checks over 26 counts.
- **Space:** $O(1)$ - a 26-entry table.

## Edge cases

- `"abcc"`: deleting a `c` leaves counts 1, 1, 1 - true.
- `"aazz"`: any deletion leaves 1, 2 - false.
- `"aabbb"`: delete a `b` to get 2, 2 - true; `"aaabbb"` gives 2, 3 - false.
- `"aaa"`: delete one `a` to get 2 - true, a single distinct frequency is enough.
- `"abc"`: all counts 1; any deletion leaves 1, 1 - true.
- Letter disappearing: `"aab"` - deleting an `a` leaves `a:1, b:1` - true, and the zero count is ignored.
- One-letter word: the sole deletion empties the string, and the reference returns false because it requires exactly one distinct non-zero frequency (the set is empty).
