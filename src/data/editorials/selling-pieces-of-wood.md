Cut an `m x n` board - cuts must span the whole piece - into smaller axis-aligned rectangles, sell some of them at the given prices, and maximize revenue; unsold pieces are worth 0, and pieces cannot be rotated. With `m, n <= 200`, trying every sequence of cuts is exponential. A DP over rectangles with every cut position has only $O(m n)$ states and $O(m + n)$ splits each - about 16 million operations - so the exponential version is the trap, along with forgetting that a piece may be more valuable cut than sold whole.

## Approach

Memoized recursion on the rectangle size. `best(h, w)` is the maximum revenue obtainable from an `h x w` piece:

- selling it whole for `price[h][w]` if listed, else 0;
- any horizontal cut `i` (`1 <= i < h`) gives `best(i, w) + best(h-i, w)`;
- any vertical cut `j` gives `best(h, j) + best(h, w-j)`.

Only cuts up to half the dimension are tried: `i` and `h-i` produce the same two pieces, so the other half repeats the same sum. Prices are stored in a nested map, and memoization collapses the cut tree, since there are only `m*n` rectangle sizes.

```text
price = map from (h, w) to price
memo = {}

best(h, w):
    if (h, w) in memo: return memo[h, w]
    ans = price.get((h, w), 0)
    for i = 1 .. h/2:
        ans = max(ans, best(i, w) + best(h - i, w))
    for j = 1 .. w/2:
        ans = max(ans, best(h, j) + best(h, w - j))
    memo[h, w] = ans
    return ans

return best(m, n)
```

By induction on the area: a strategy for an `h x w` piece either sells it whole, or makes some first cut and then optimizes each side independently. The recurrence tries every distinct first cut (half is enough, since `{i, h-i}` is the same split) and, assuming smaller rectangles are solved optimally, takes the best. The base cases are the pieces that cannot be cut further. Memoization returns the same value for repeated sizes, so the maximum over all strategies is exact.

## Complexity

- **Time:** $O(m n (m + n))$ - $m n$ states, $O(m + n)$ cuts each; about 16M operations at the limits.
- **Space:** $O(m n)$ for the memo plus the price map.

## Edge cases

- A shape with no listed price is worth 0 whole, but may still be cut profitably.
- Selling whole may beat cutting, or vice versa - both are in the `max`.
- A `1 x 1` piece with no price yields 0.
- Only half the cuts are tried, yet both orientations of each piece still appear through the recursive calls.
- Prices for shapes larger than the current piece are simply never looked up.
- The same piece shape may be sold repeatedly - nothing in the recurrence limits reuse.
