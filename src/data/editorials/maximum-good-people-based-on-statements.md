Each of `n` people is either good (always truthful) or bad (may say anything), and `statements[i][j]` records what person `i` said about person `j`: `0` bad, `1` good, or `2` nothing. We need the largest number of good people consistent with the statements. The naive trap is propagating statements greedily: since bad people's claims carry no weight, a statement is only a constraint when its speaker is good, and that depends on the assignment you are trying to find. With `n <= 15`, there are only `2^n` assignments, so trying all of them is the right move.

## Approach

Encode an assignment as a bitmask where bit `j` set means person `j` is good. For every mask from `1` to `2^n - 1`, validate it: for each person `i` with bit `i` set (a good person), every statement `statements[i][j]` other than `2` must agree with bit `j` - a claim of `1` requires `j` good, a claim of `0` requires `j` bad. On the first disagreement the mask is impossible and scores `0`; otherwise its score is the number of good people in it. The answer is the maximum score.

```text
best = 0
for mask in 1 .. (1 << n) - 1:
    cnt = 0
    valid = true
    for i in 0 .. n - 1 where mask has bit i:
        for j in 0 .. n - 1:
            if statements[i][j] < 2 and bit(mask, j) != statements[i][j]:
                valid = false
        cnt += 1
    if valid: best = max(best, cnt)
return best
```

The invariant is that `check(mask)` returns the number of good people in `mask` exactly when every statement made by a good person is true, and `0` otherwise. Bad people are unconstrained, so no other condition is needed. Every real configuration maps to one mask, and any accepted mask is realizable by declaring exactly its bits good - the good people's claims all hold, and the bad people can be assumed to lie or tell the truth freely. Maximizing over masks therefore yields the true maximum. The all-bad mask is skipped, but it scores `0` and the Go reference initializes `ans = 0`, so the result is unchanged.

## Complexity

- **Time:** `O(2^n * n^2)` - `2^n` masks, each checked against at most `n^2` statements; about 7 million checks at `n = 15`.
- **Space:** `O(1)` beyond the input.

## Edge cases

- `n = 2`: the four assignments are checked directly; the examples yield `2` and `1`.
- All statements `2`: every mask is valid, so the answer is `n`.
- Mutually contradictory claims (each says the other is good while one is not) simply invalidate the inconsistent masks.
- A good person's claim about a bad person must say `0`; otherwise that mask is rejected.
- Diagonal entries are always `2` and are ignored by the `x < 2` test.
