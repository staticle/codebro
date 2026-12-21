A permutation of `1..n` with `n <= 50`, adjacent swaps allowed, and the goal is `1` first and `n` last. Any permutation can be sorted by adjacent swaps, so the only question is the minimum count - and the naive trap is simulating swaps or treating the two targets as independent without noticing what happens when `n` sits to the left of `1`.

## Approach

Let `i` be the index of `1` and `j` the index of `n`. Sliding `1` to the front costs exactly `i` swaps, and sliding `n` to the end costs exactly `n-1-j`. If `i < j` the two movements never cross, for a total of `i + n - 1 - j`. If `i > j`, then `1` is to the right of `n`; at some point the two must swap with each other, and that single swap advances both toward their goals, so it was counted twice in the naive sum and must be subtracted once: `i + n - 2 - j`. The code writes both cases as `i + n - j - k`, with `k = 1` when `i < j` and `k = 2` otherwise.

```text
n = len(nums)
i = index of 1 in nums
j = index of n in nums
k = 1 if i < j else 2
return i + n - j - k
```

Each adjacent swap changes the position of `1` by at most one and the position of `n` by at most one, so at least `i` swaps must involve `1` on its way left and at least `n-1-j` must involve `n` on its way right; a swap of `1` with `n` fulfills one of each simultaneously and can happen at most once. That gives the lower bound `i + (n-1-j) - [i > j]`, which bubbling `1` left and `n` right achieves: every swap moves one target the right way, and the single crossing swap is shared. The formula evaluates exactly that bound.

## Complexity

- **Time:** $O(n)$ to locate both values.
- **Space:** $O(1)$.

## Edge cases

- Already semi-ordered (`[1,...,n]`): `i = 0`, `j = n-1`, `i < j`, answer 0.
- `[2,1,4,3]`: `i = 1`, `j = 2`, answer `1 + 4 - 2 - 1 = 2`.
- `[2,4,1,3]`: `i = 2`, `j = 1`, answer `2 + 4 - 1 - 2 = 3`.
- `n` left of `1` (`[2,1]` with `n = 2`): `i = 1`, `j = 0`, answer `1 + 2 - 0 - 2 = 1` - the single swap fixes both.
- `n = 2`: the cases collapse to `[1,2]` giving 0 and `[2,1]` giving 1.
- `1` at the end and `n` at the front: the crossing saving applies.
