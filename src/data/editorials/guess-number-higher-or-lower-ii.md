This is the adversarial version of guessing: the secret is in `[1, n]`, and every wrong guess `x` costs `x` dollars. Return the minimum budget that guarantees a win no matter which number was chosen. Binary search is no longer optimal - it minimizes the *number* of guesses, but a wrong guess near the top of the range is expensive, so the optimal strategy shifts its guesses downward. The naive trap is to treat this as "find the number", when it is really a minimax game: you choose a guess, an adversary chooses the worse side.

## Approach

Let `f[i][j]` be the minimum guaranteed cost when the secret is known to lie in `[i, j]`; `f[i][i] = 0`, since nothing needs to be paid. Guess `k` in `[i, j]`:

- pay `k`;
- if wrong, the adversary picks whichever side costs more, so the remaining cost is `max(f[i][k-1], f[k+1][j])`;
- the total for this `k` is `k + max(...)`, and `f[i][j]` is the minimum over `k`.

Fill intervals by increasing length. The reference seeds `f[i][j] = j + f[i][j-1]` (the candidate `k = j`, where the right side is empty) and then tries every `k` from `i` to `j-1`.

```text
f = (n+1) x (n+1) zeros
for i from n-1 down to 1:
    for j from i+1 to n:
        f[i][j] = j + f[i][j-1]
        for k from i to j-1:
            f[i][j] = min(f[i][j], k + max(f[i][k-1], f[k+1][j]))
return f[1][n]
```

Empty intervals are represented by the zero border `f[i][i-1] = 0`, which is why the table is indexed from 1 and initialized to zeros. By induction on the interval length: any first guess `k` costs `k` and leaves one of the two subintervals, whose optimal guarantee is already known, so the adversary can force the maximum; conversely, guessing `k` and then playing optimally on the reported side guarantees exactly that amount. Taking the minimum over `k` gives the value of the game, and `f[1][n]` is the answer.

## Complexity

- **Time:** `O(n^3)` - `O(n^2)` intervals, each trying `O(n)` guesses; about $n^3/6$ operations for `n = 200`.
- **Space:** `O(n^2)` for the table.

## Edge cases

- `n = 1`: no interval of length at least 2 exists, returns 0.
- `n = 2`: returns 1 - guess 1, and if wrong the secret must be 2.
- The candidate `k = j` is only covered by the initialization; forgetting it misses the best guess for many intervals.
- `f[i][i-1]` (empty left side) and `f[j+1][j]` (empty right side) must read as 0, not out of bounds.
