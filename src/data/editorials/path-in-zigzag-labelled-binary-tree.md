An infinite binary tree is labelled row by row: odd rows left to right, even rows right to left, so row $r$ (1-indexed) occupies labels $[2^{r-1}, 2^r - 1]$ either in order or reversed. Given a `label`, return the labels on the root-to-node path.

The constraint that matters is that `label <= 10^6`, so the tree has at most 20 rows - anything polynomial in the depth is trivially fast. The naive trap is materializing the rows or the tree and then walking pointers: it is wasteful and easy to get the reversal wrong. The clean way is to compute the parent arithmetically, by comparing with an ordinary heap-indexed tree where the parent of `x` is `x >> 1`.

## The key observation

The label of a node in row $i$ is the reflection of its normal heap index within the row: `mirror = (2^(i-1) + 2^i - 1) - label`. The parent's normal index is `mirror >> 1`, and because the rows alternate direction, halving the mirrored index lands directly on the parent's zigzag label - no second reflection is needed.

## Approach

1. Find the row: `x = 1`, `i = 1`; while `x << 1 <= label`, set `x <<= 1` and `i += 1`. Now `2^(i-1) <= label <= 2^i - 1`.
2. Allocate an answer array of length `i`.
3. Repeatedly store `label` at position `i - 1`, replace `label` with `((2^(i-1) + 2^i - 1) - label) >> 1`, and decrement `i`, until `i` is zero.

```text
pathInZigZagTree(label):
    x = 1; i = 1
    while (x << 1) <= label:
        x <<= 1
        i += 1
    ans = new array of length i
    while i > 0:
        ans[i - 1] = label
        label = ((1 << (i - 1)) + (1 << i) - 1 - label) >> 1
        i -= 1
    return ans
```

Let $S_i = 2^{i-1} + 2^i - 1$, so the reflection in row $i$ is $S_i - label$, and note $S_i = 2S_{i-1} + 1$. If row $i$ runs left to right, the parent row is reversed, and the parent label is $S_{i-1} - \lfloor label/2 \rfloor = \lfloor (2S_{i-1} + 1 - label)/2 \rfloor = \lfloor (S_i - label)/2 \rfloor$. If row $i$ is reversed, its normal index is already $S_i - label$, and halving it gives the parent's normal index, which equals its label in the left-to-right row $i-1$. Both cases are the same formula, so every step moves one row up to the true parent; filling the array from the back yields the path root to node in order.

## Complexity

- **Time:** $O(\log label)$ - one step per row, at most 20.
- **Space:** $O(\log label)$ for the returned path.

## Edge cases

- `label = 1` - the path is `[1]`.
- A power of two - the row's smallest normal index, which in a reversed row is printed last.
- The last label of a row - the other end of the reversal.
- Alternating row directions - the formula handles both cases uniformly.
- Maximum `label = 10^6` - about 20 rows, still trivial.
