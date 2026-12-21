`n` passengers board in order. The first has lost their ticket and takes a uniformly random seat; each later passenger takes their own seat if it is free, and otherwise picks uniformly among the free seats. We need the probability that passenger `n` ends in seat `n`. Simulating seat configurations is exponential, but the answer barely depends on `n`: the only thing that matters is the first moment someone randomly takes seat `1` or seat `n`.

## The key observation

Until seat `1` or seat `n` is taken, both are free. Whenever a passenger must choose randomly, they choose uniformly from a set that contains both, so by symmetry the first of the two to be taken is seat `1` with probability `1/2` and seat `n` with probability `1/2`. If seat `1` goes first, every remaining passenger finds their own seat and passenger `n` succeeds; if seat `n` goes first, passenger `n` fails. There is no other outcome.

## Approach

- If `n == 1`, passenger `1` is passenger `n` and the only seat is theirs: probability `1`.
- For every `n >= 2`, return `0.5`.

Concretely, if passenger `1` picks seat `k` with `1 < k < n`, passengers `2` through `k - 1` sit correctly and passenger `k` becomes a new "first chooser" facing free seats `{1, n, k + 1, ..., n}`. The situation repeats with the same symmetry, so the process reduces to a sequence of fair choices between two absorbing seats.

```text
if n == 1:
    return 1
return 0.5
```

For `n >= 2`, condition on the first random choice. Picking seat `1` (or the chooser's own seat when it is `1`) makes everyone after take their own seat, so passenger `n` succeeds. Picking seat `n` makes passenger `n` fail. Picking any interior seat `k` moves the randomness to passenger `k`, with seats `1` and `n` still both free. By induction on the number of free seats, every random choice is uniform over a set containing both absorbing seats, so their total probabilities are equal and sum to one: each is `1/2`. For `n == 1` there is nothing random. This is why the answer is constant and why no simulation over the `n` seats is needed.

## Complexity

- **Time:** `O(1)` - a single comparison.
- **Space:** `O(1)`.

## Edge cases

- `n = 1`: returns `1`.
- `n = 2`: the first passenger picks seat `1` or `2`, so the probability is `1/2`.
- `n = 3`: first picks `1` (success), `3` (failure), or `2` (then a fair choice between `1` and `3`), still `1/2`.
- Any `n >= 2`: the same constant, despite the growing number of seats.
- The result is a float; `0.5` and `1` are exactly representable.
