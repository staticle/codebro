Up to $10^5$ batches of buy and sell orders arrive in sequence, with prices and amounts up to $10^9$. A buy matches the cheapest sell while that sell's price is at most the buy price; a sell matches the most expensive buy while that buy's price is at least the sell price. Return the total unexecuted amount modulo $10^9+7$. Re-scanning the backlog for the best opposite price on every order is quadratic. The observation that fixes it: at any moment only the extreme price on the opposite side can match, so two priority queues are enough.

## Approach

Keep a max-heap of buy orders (store `-price` in a min-heap) and a min-heap of sell orders, each entry a `(price, amount)` batch. For each incoming order:

1. Buy `(p, a)`: while `a > 0` and the cheapest sell has price $\le p$, pop it. If `a` covers its amount `y`, subtract `y` and continue; otherwise push back `(price, y - a)` and set `a = 0`. If any amount remains, push `(-p, a)` onto the buy heap.
2. Sell `(p, a)`: symmetric - while `a > 0` and the most expensive buy has price $\ge p$, pop, consume, re-push a partial remainder, and push `(p, a)` if something remains.

Finally sum every remaining amount in both heaps and reduce modulo $10^9+7$.

```text
buy = max-heap, sell = min-heap
for price, amount, type in orders:
    if type == 0:
        while amount > 0 and sell not empty and sell.min.price <= price:
            x, y = sell.pop_min()
            if amount >= y: amount -= y
            else: sell.push(x, y - amount); amount = 0
        if amount > 0: buy.push(price, amount)
    else:
        while amount > 0 and buy not empty and buy.max.price >= price:
            x, y = buy.pop_max()
            if amount >= y: amount -= y
            else: buy.push(x, y - amount); amount = 0
        if amount > 0: sell.push(price, amount)
return (sum of amounts in buy and sell) mod (10^9 + 7)
```

The invariant is that after each batch the heaps hold exactly the unexecuted orders. The heap order exposes precisely the order the matching rule names, and the while loops execute every match that rule forces; a popped batch is either fully consumed or partially restored at its unchanged price. When a loop stops, either the incoming order is exhausted or the best opposite price violates the condition, so no further match exists and pushing the remainder is correct. Summing the batches therefore counts the backlog.

## Complexity

- **Time:** $O(n \log n)$ - each batch is pushed once and popped at most once, with at most one partial re-push per input order.
- **Space:** $O(n)$ - the two heaps.

## Edge cases

- No opposite orders, or prices that never cross: everything ends in the backlog.
- Exact price match: the `<=` and `>=` conditions let the orders execute.
- Partial fills: the remainder stays in the heap at the same price.
- Complete matching: both heaps end empty and the answer is `0`.
- Amounts up to $10^9$ across many batches: the total is reduced modulo $10^9+7$ only at the end.
- One order can consume many batches, and many orders can consume one batch.
