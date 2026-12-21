A balanced string has equal numbers of `L` and `R`, and it must be cut into the maximum number of balanced pieces - contiguous substrings, in order, covering the whole string. With `n` up to 1000, a DP over cut positions is the naive trap: `O(n^2)` states, and checking every substring for balance adds another factor. The structure makes it unnecessary.

## The key observation

Score `L` as +1 and `R` as -1. A substring is balanced exactly when its score is 0, so in any valid split every cut sits at a prefix whose running score is 0. Those positions are fixed by the string, and cutting at all of them yields balanced pieces - so the maximum number of pieces is just the number of times the running score returns to 0.

## Approach

Keep one counter and one answer. Scan left to right: add 1 for `L`, subtract 1 for `R`, and whenever the counter is 0 increment the answer. The final counter is 0 because the input is balanced.

```text
ans = 0
balance = 0
for c in s:
    if c == 'L': balance += 1
    else: balance -= 1
    if balance == 0: ans += 1
return ans
```

Every cut of a valid split ends a prefix with balance 0, and different cuts are different positions, so a split has at most as many pieces as there are zero-balance prefixes - the greedy count is an upper bound. Cutting at every zero-balance position attains it: between two consecutive zeros the balance is 0 at both ends, so each piece has equal `L` and `R` and is balanced, and the pieces cover the string. Hence the count is exactly the maximum.

## Complexity

- **Time:** `O(n)` - one pass over the string.
- **Space:** `O(1)` - two integers.

## Edge cases

- `"LR"` and `"RL"`: one piece each, answer 1.
- `"LLLLRRRR"`: the balance returns to zero only at the end, answer 1.
- Alternating `"LRLR..."`: zero every two characters, answer `n/2`.
- The prefix balance can go negative (`"RRLL"`); the argument does not depend on its sign.
- The input is guaranteed balanced, so the scan ends at 0; the count itself would be correct for any prefix structure.
