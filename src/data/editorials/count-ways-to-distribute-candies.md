We have $n$ distinct candies and $k$ identical bags, and we must use every bag at least once. Two distributions are the same when the candies grouped together are the same, regardless of bag order or order inside a bag. This is exactly a partition of an $n$-element set into $k$ nonempty blocks. The naive trap is counting assignments of candies to labeled bags, $k^n$, and dividing by $k!$: that overcounts because bags may be empty, and it also mishandles the symmetry when some bags are empty. Inclusion-exclusion on surjections would work, but the reference uses a clean $O(nk)$ DP.

## The key observation

Insert candies one at a time, in label order. Let `f[i][j]` be the number of ways to distribute the first `i` candies into exactly `j` nonempty bags. Candy `i` has two kinds of fate: it joins one of the `j` existing bags, which can happen in `j` ways, or it starts a brand-new bag. Because bags are unlabeled, there is exactly one way to start a new bag - there is no choice of which bag, since all empty bags are the same. Hence

$$f[i][j] = j \cdot f[i-1][j] + f[i-1][j-1].$$

These are the Stirling numbers of the second kind.

## Approach

Initialize `f[0][0] = 1` (no candies, no bags is the single empty distribution) and every other entry zero. Fill the table for `i` from 1 to `n` and `j` from 1 to `k`, reducing modulo $10^9+7$. The answer is `f[n][k]`.

```text
f = (n+1) x (k+1) table of zeros
f[0][0] = 1
for i in 1..n:
    for j in 1..k:
        f[i][j] = (j * f[i-1][j] + f[i-1][j-1]) mod (10^9 + 7)
return f[n][k]
```

## Correctness

Every distribution of `i` candies into `j` bags falls into exactly one of two cases according to where candy `i` goes. If its bag already contains some of the first `i-1` candies, removing candy `i` leaves a distribution of `i-1` candies into the same `j` nonempty bags; the bag it came from is identifiable by its contents, so there are `j` distinct ways to add it back, giving `j * f[i-1][j]`. If candy `i` is alone in its bag, removing it leaves `i-1` candies in `j-1` bags, and adding a singleton bag is a single possibility because bags are unlabeled, giving `f[i-1][j-1]`. The cases are disjoint and exhaustive, so the recurrence counts each distribution exactly once, and induction from the base case proves `f[n][k]` is the answer.

## Complexity

- **Time:** $O(nk)$ - one constant-time transition per table cell.
- **Space:** $O(nk)$ for the full table; a rolling row reduces it to $O(k)$ since row `i` depends only on row `i-1`.

## Edge cases

- `k = 1`: every candy goes into the single bag, so the answer is 1.
- `k = n`: each candy gets its own bag, so the answer is 1.
- `k = n - 1`: exactly one bag holds two candies, so the answer is $\binom{n}{2}$.
- `n = 1, k = 1`: the single candy fills the single bag, answer 1.
- Large results are reduced at every step, so no intermediate overflow occurs in the reference's modular arithmetic.
