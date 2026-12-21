A squirrel in a `height x width` garden must carry nuts to a tree, one nut at a time, moving in four directions, and we want the minimum total number of moves. With up to 5000 nuts, the naive trap is to try orderings - there are $N!$ - or to greedily fetch the nearest nut first. Greedy is wrong: the first nut is reached from the squirrel's position, while every later nut is fetched from the tree, so spending a long trip on the first nut can be exactly the right trade.

## Approach

Use Manhattan distance, since movement is four-directional. For each nut define:

- `a = dist(nut, tree)` - one leg between the tree and the nut,
- `b = dist(nut, squirrel)` - the squirrel's initial trip to that nut.

Every nut except the first is fetched as a round trip from the tree: tree to nut to tree, costing `2a`. The first nut is different: the squirrel goes from its start to that nut (`b`) and then to the tree (`a`). If the first nut is `f`, the total is:

```text
2 * sum(a over all nuts) - a_f + b_f
```

So compute `s = 2 * sum(a)` once, then minimize `s - a + b` over all nuts. The grid dimensions never enter the cost - only coordinates matter.

```text
tr, tc = tree; sr, sc = squirrel
s = 2 * sum(|r - tr| + |c - tc| for each nut (r, c))
ans = +inf
for each nut (r, c):
    a = |r - tr| + |c - tc|
    b = |r - sr| + |c - sc|
    ans = min(ans, s - a + b)
return ans
```

Any complete plan is an ordering of the nuts, and its cost decomposes into the first nut's special trip plus a round trip for each remaining nut - this accounts for every move exactly once. Conversely, for any chosen first nut the squirrel can fetch it, then fetch the rest in any order, so `s - a + b` is achievable for every nut. Minimizing over the choice of first nut therefore gives the true optimum. The greedy counterexample fits here: the nearest nut has small `b` but maybe small `a` too, while a farther nut can save more by being the first.

## Complexity

- **Time:** $O(N)$ - one pass to accumulate `s`, one pass to take the minimum, `N = nuts.length`.
- **Space:** $O(1)$ extra - a few scalars.

## Edge cases

- One nut: answer is `a + b`, the formula with a single term.
- Squirrel starts on the tree: `b = a` for every nut, so the answer is `2 * sum(a)`, as expected.
- A nut under the tree: `a = 0`, so making it first saves nothing and adds `b`.
- Multiple nuts at the same position: each is counted separately, which is correct since each must be carried.
- Squirrel already standing on a nut: that nut's `b = 0`, making it a cheap first choice.
