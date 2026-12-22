Two reviewers rank the same candidates by ability, and within each group of equal ability each order is an independent uniform random permutation. `X` counts candidates sitting at the same position in both orders; return `E[X]`. The naive trap is following the hint literally: computing `Pr(X = k)` means reasoning about joint permutation patterns, and with a tie group of size `c` that is a sum over `(c!)^2` pairs. Linearity of expectation avoids the distribution entirely.

## The key observation

Candidates with different ability values can never share a position, because both orders are sorted by ability. So `X` splits into independent contributions, one per tie group. In a group of size `c`, fix a candidate: each reviewer places it uniformly and independently, so the probability it lands at the same position in both orders is $\sum_{p=1}^{c} \frac{1}{c} \cdot \frac{1}{c} = \frac{1}{c}$. By linearity, the group's expected matching count is $c \cdot \frac{1}{c} = 1$, and summing over groups gives the number of distinct scores.

## Approach

```text
seen = empty set
for v in scores: seen.add(v)
return size(seen)
```

Expectation is linear regardless of dependence between the indicators, so `E[X]` is the sum over candidates of the probability of matching position. The derivation above evaluates each candidate's probability as `1/c`, where `c` is the size of its tie group, and each group contributes exactly one in total. Hence the expected value - an integer, despite the randomness - equals the number of distinct ability values.

## Complexity

- **Time:** $O(n)$ - one pass with a hash set.
- **Space:** $O(n)$ - at most one entry per distinct score.

## Edge cases

- All scores distinct: both orders are identical, `X = n`, expected `n`.
- All scores equal: expected `1`, matching the two-candidate example `(2 + 0 + 2 + 0) / 4 = 1`.
- One candidate: answer `1`.
- Duplicates in different groups: each group contributes independently, so scattered duplicates simply reduce the count.
- Large values up to $10^6$: only equality matters, so the set stores values directly.
