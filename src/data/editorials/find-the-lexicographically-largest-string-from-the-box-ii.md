`word` is split into `numFriends` non-empty pieces over every distinct split; the answer is the lexicographically largest piece that ever lands in the box. With `n` up to `2 * 10^5`, enumerating splits is hopeless (a binomial coefficient) and even enumerating all substrings is `O(n^2)`. The naive trap is simulating the rounds or comparing every substring; the problem has to collapse to one linear scan over suffixes.

## The key observation

A piece of some split can be any substring of length at most `n - numFriends + 1`: the other pieces need one character each, and the rest can be cut around it. So the answer is the largest substring of `word` with length at most `cap = n - numFriends + 1`.

For a fixed start, the best substring is the longest allowed prefix of that suffix, since extending a string makes it larger. Truncation to the same cap cannot reverse an order, so the largest suffix wins; the problem becomes "find the maximum suffix, cut it to `cap`".

## Approach

The reference solution finds the maximum suffix with the classic two-pointer doubling scan. Keep `i` as the current best candidate start, `j` as a challenger, and `k` as the length of the common prefix of `word[i:]` and `word[j:]`:

- Equal characters at `i + k` and `j + k`: `k` grows.
- `word[i + k] < word[j + k]`: `i` and every start up to `i + k` lose (each is a shifted copy of a beaten suffix) - move `i` to `i + k + 1`, reset `k`, keep `j` ahead of `i`.
- `word[i + k] > word[j + k]`: the same argument eliminates the challenger block - move `j` to `j + k + 1` and reset `k`.

When `j + k` runs off the end, `word[i:]` is the maximum suffix. Slice it to `cap` characters (or its own length if shorter). `numFriends == 1` gives `cap = n`, returning the whole word.

```text
if numFriends == 1: return word

n = len(word)
i = 0; j = 1; k = 0
while j + k < n:
    if word[i + k] == word[j + k]:
        k += 1
    elif word[i + k] < word[j + k]:
        i += k + 1
        k = 0
        if i >= j: j = i + 1
    else:
        j += k + 1
        k = 0

cap = n - numFriends + 1
return word[i : i + cap]
```

The invariant: no suffix starting before `j` beats `word[i:]`, and `k` is the common-prefix length of the suffixes at `i` and `j`. On a mismatch the losing block is discarded because each start inside it inherits the same losing comparison shifted by its offset. Each iteration extends `k` or advances `i` or `j` past a block, so the scan is linear. At the end every rival is eliminated and `word[i:]` is the maximum suffix; truncating it to `cap` gives the largest legal piece.

## Complexity

- **Time:** `O(n)` - `i` and `j` never move backward, and `k` resets only when a pointer jumps past it.
- **Space:** `O(1)` auxiliary; the returned slice is `O(cap)`.

## Edge cases

- `numFriends == 1`: the whole word is returned.
- `numFriends == n`: `cap` is 1, so the answer is the largest single character.
- All characters equal: the maximum suffix is the whole string, and the answer is `cap` copies of that character.
- Periodic words like `"abab"`: the tie case keeps `k` growing until a boundary ends the loop.
- Single-character word: both special cases return that character.
