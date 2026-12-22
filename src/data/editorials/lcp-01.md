Little A guesses one of 1, 2, 3 each round and Little B picks one of 1, 2, 3; after three rounds, count how many guesses were exactly right. `guess` and `answer` both have length 3 and hold values in `{1,2,3}`. The problem is deliberately tiny, so there is no algorithmic depth to find - the only real risk is misreading "correct" as "guessed the same number at some point". The naive trap is comparing the arrays as multisets or counting values that appear in both - `[1,1,2]` versus `[1,2,2]` shares every value but matches only at position 0.

## Approach

Pair the arrays position by position and count the positions where the entries are equal. Each index is one round: the guess and the answer for that round are stored at the same index in the two arrays, so a single pass is enough.

```text
count = 0
for i in 0..len(guess)-1:
    if guess[i] == answer[i]:
        count += 1
return count
```

A round is won exactly when the two entries at that index are equal, and the rounds are independent, so the total is the sum of the per-round indicators. Nothing carries from one round to the next, which is why any set-based comparison can overcount: a correct value in the wrong round is not a correct guess. Conversely, every position with equal entries contributes exactly once, so the count is neither too small nor too large.

## Complexity

- **Time:** `O(n)` with `n = 3`, i.e. constant.
- **Space:** `O(1)`.

## Edge cases

- All three match: `3`.
- None match: `0`.
- Repeated values, e.g. `guess = [1,1,1]`, `answer = [1,2,1]`: `2`.
- The arrays are permutations of each other but shifted: only positions that agree count.
- Same multiset in different positions: not counted.
- Guess and answer swapped: equality is symmetric, so the count is unchanged.
