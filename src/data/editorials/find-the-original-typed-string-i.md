The final word on screen is `word`, and Alice held at most one key too long. We must count the distinct strings she might have intended to type. With `word.length <= 100`, even a quadratic scan would be harmless - the real trap is overcounting. Multiplying the possible lengths of every run would allow two runs to be over-typed at once, which the "at most once" rule forbids. Another tempting mistake is to count deletion sequences rather than distinct originals; with a single over-typed run the two coincide, but only because no other run changes.

## The key observation

An original string has the same run structure as the final word: each maximal block of equal letters can only be shortened, never removed or merged, because Alice's mistake duplicates a character she was already typing. If no key was held too long there is exactly one original, `word` itself. If the run of length $L$ was the over-typed one, the intended run could have had any length from $1$ to $L-1$, giving $L-1$ distinct originals. Choices from different runs produce different strings, so the answer is $1 + \sum (L-1)$, and $\sum(L-1)$ is exactly the number of adjacent equal pairs in `word`.

## Approach

Walk the string once, comparing each character with its predecessor, and add one to a counter that starts at 1 for every equal pair. Each equal pair represents one more way to shorten its run while keeping at least one copy of the letter, so the counter ends at the number of distinct originals.

```text
ans = 1
for i from 1 to len(word) - 1:
    if word[i] == word[i - 1]:
        ans += 1
return ans
```

For a run of length $L$ there are exactly $L-1$ equal adjacent pairs, matching its $L-1$ possible shortened lengths. Every original counted is produced by shortening one run by some amount, so it is distinct from originals produced from another run or by another amount, and the untouched word is the extra $1$. Hence the scan enumerates each possible original exactly once.

## Complexity

- **Time:** `O(n)` - one pass over the string.
- **Space:** `O(1)` - a single counter.

## Edge cases

- All letters distinct (`"abcd"`): no equal pair, answer `1`.
- One character: answer `1`.
- One long run (`"aaaa"`): lengths 1, 2, 3 or 4 - answer `4`.
- Several runs: each contributes independently, because only one of them may be shortened.
