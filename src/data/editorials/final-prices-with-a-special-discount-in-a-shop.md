For each item `i`, the discount is `prices[j]` for the smallest `j > i` with `prices[j] <= prices[i]`, or zero if none exists; return each price minus its discount. With `n <= 500` an `O(n^2)` scan passes, but the intended structure is a monotonic stack in `O(n)`. The naive traps are using the minimum to the right instead of the nearest smaller-or-equal price (for `[8,4,6,2,3]`, item 0 gets a discount of `4`, not `2`), using `<` instead of `<=` (equal prices do discount), and rescanning from every index.

## The key observation

Scanning right to left, keep a stack of candidate prices. Any candidate larger than the current price `x` can be discarded forever: `x` lies closer to every future index and is no larger, so the taller candidate can never be the nearest valid discount again. What remains has the nearest smaller-or-equal price on top.

## Approach

1. Start with an empty stack and walk `i` from `n-1` down to `0`.
2. Let `x = prices[i]`. While the stack is non-empty and `x < top`, pop.
3. If the stack is non-empty, subtract its top from `prices[i]`.
4. Push `x` and continue.

```text
finalPrices(prices):
    stk = []
    for i = len(prices)-1 down to 0:
        x = prices[i]
        while stk not empty and x < stk.top: stk.pop()
        if stk not empty: prices[i] = x - stk.top
        stk.push(x)
    return prices
```

By induction, after processing `i` the stack holds indices `j >= i` whose prices increase from bottom to top, and for each such `j`, `prices[j]` is strictly smaller than every price between `i` and `j`; the nearest index sits at the top. When `x` arrives, every popped candidate has a larger price, so it is not a valid discount for `i`, and for any later `i' < i` the current index is closer and cheaper, so popping loses nothing. The remaining top has `prices[top] <= x` and is the nearest surviving index, hence the required `j`; if the stack is empty there is no `j > i` with `prices[j] <= x`, so there is no discount. The last element starts with an empty stack and is unchanged.

## Complexity

- **Time:** `O(n)` - each index is pushed once and popped at most once.
- **Space:** `O(n)` for the stack in the worst case (strictly increasing prices).

## Edge cases

- Strictly increasing `[1,2,3,4,5]`: no discounts, output equals input.
- Equal prices, e.g. `[10,1,1,6]` gives `[9,0,1,6]`: equality qualifies as a discount.
- Strictly decreasing: every item except the last is discounted by its successor.
- Single element: returned unchanged.
- The array is modified in place; return it (a copy is fine if the caller needs the original).
