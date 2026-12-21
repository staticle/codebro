Given `2n` balls in `k` colors (`balls[i]` of color `i`), shuffle them uniformly, put the first `n` in box 1 and the rest in box 2, and find the probability that both boxes contain the same number of distinct colors. Here `k <= 8`, each `balls[i] <= 6`, and `2n <= 48`: the number of distributions is astronomic while colors and capacity are tiny. The naive trap is enumerating shuffles or subsets - up to $\binom{48}{24} \approx 3.2 \times 10^{13}$ ways to choose box 1.

## The key observation

A uniform shuffle split at position `n` is the same as choosing a uniformly random `n`-element subset of the `2n` labeled balls for box 1. So the answer is

$$\frac{\#\{\text{size-}n\text{ subsets with equal distinct counts}\}}{\binom{2n}{n}},$$

and a subset is described by how many balls of each color it takes, $x_i$, with $\sum x_i = n$, weighted by $\prod_i \binom{balls[i]}{x_i}$.

## Approach

Run a memoized DFS over colors with state `(i, j, diff)`: `i` colors decided, `j` balls still to place in box 1, and `diff` = distinct(box 1) - distinct(box 2) so far. For each `x` in `0..balls[i]` balls of color `i` sent to box 1, the color contributes `+1` to `diff` if `x == balls[i]` (all of it in box 1), `-1` if `x == 0` (all in box 2), and `0` if it is split. Multiply each branch by $\binom{balls[i]}{x}$. A state succeeds only when all colors are decided, `j == 0`, and `diff == 0`; finally divide by $\binom{2n}{n}$.

```text
getProbability(balls):
    n = sum(balls) / 2
    k = len(balls)
    memo = {}
    dfs(i, j, diff):
        if i == k: return 1 if j == 0 and diff == 0 else 0
        if j < 0: return 0
        if (i, j, diff) in memo: return memo[(i, j, diff)]
        total = 0
        for x = 0 .. balls[i]:
            if x == balls[i]: delta = 1
            else if x == 0: delta = -1
            else: delta = 0
            total += dfs(i + 1, j - x, diff + delta) * C(balls[i], x)
        memo[(i, j, diff)] = total
        return total
    return dfs(0, n, 0) / C(2 * n, n)
```

Every vector $(x_0, \dots, x_{k-1})$ with $\sum x_i = n$ corresponds to $\prod_i \binom{balls[i]}{x_i}$ subsets, and every `n`-subset arises from exactly one such vector, so the DFS counts favorable subsets without double counting. At the end, `diff` is the difference of distinct-color counts: a color counts for a box exactly when that box received at least one ball of it. So the numerator counts subsets where the counts match, and all $\binom{2n}{n}$ subsets are equally likely, making the ratio the probability.

## Complexity

- **Time:** `O(k^2 * n * B)` - `diff` lies in `[-k, k]`, giving `O(k * n * k)` states, each trying at most `B + 1 <= 7` choices (`B` = largest color count).
- **Space:** `O(k^2 * n)` for the memo table, plus the binomial table.

## Edge cases

- `k = 1`: both boxes always hold one distinct color, probability 1.
- `balls = [1,1]`: probability 1, as in the first example.
- `balls = [1,3]`: any split gives one box two distinct colors and the other one, so the probability is 0.
- A color split between boxes contributes 0 to `diff` but is still one distinct color in each box.
- Maximum counts (8 colors of 6 balls) stay well inside the memo state space.
- The result is a float checked with tolerance `1e-5`; dividing exact integers avoids accumulated drift.
