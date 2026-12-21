Starting with `numBottles` full water bottles, we can exchange `numExchange` empty bottles for one full one, drink it, and repeat. We want the maximum number of bottles drunk. Both inputs are at most 100, so even a literal simulation is fast, but the naive trap is to track full and empty bottles separately and lose an exchange to an off-by-one when leftovers combine. The reference uses a single number: the empty bottles on hand.

## Approach

Let `ans` be the bottles drunk so far and let `numBottles` track the empties on hand, starting with every initial bottle drunk (each full bottle becomes one empty). While there are at least `numExchange` empties, exchange: spending `numExchange` empties yields one full bottle, which after drinking becomes one empty, so the net change is `numExchange - 1` empties fewer and one more drink. Update `numBottles -= numExchange - 1` and `ans += 1`. When fewer than `numExchange` empties remain, no further exchange is possible, so return `ans`.

```text
ans = numBottles
while numBottles >= numExchange:
    numBottles -= numExchange - 1
    ans += 1
return ans
```

The invariant is that after $k$ exchanges, `numBottles` equals the initial count minus $k(numExchange-1)$ and `ans` equals the initial count plus $k$. Each exchange is legal because the loop condition guarantees enough empties, and it yields exactly one drink. Since `numExchange >= 2`, every exchange strictly reduces the empties, so the loop terminates. The loop performs exactly $\lfloor (initial-1)/(numExchange-1) \rfloor$ exchanges, the maximum possible: after $k$ exchanges the empties are initial $- k(numExchange-1)$, and one more is possible precisely when that is at least `numExchange`. Any strategy's exchange count obeys the same accounting, so the greedy is optimal.

## Complexity

- **Time:** $O(\text{numBottles} / (\text{numExchange}-1))$ exchanges, at most about 100 under the constraints.
- **Space:** $O(1)$.

## Edge cases

- `numExchange > numBottles`: no exchange is possible, answer `numBottles`.
- `numExchange = 2`: every empty is exchangeable, answer $2 \cdot numBottles - 1$.
- `numBottles = 1`: answer 1 for any valid `numExchange`.
- Leftover empties below `numExchange` are simply abandoned.
- `numExchange = 100` with 100 bottles: one exchange, then 1 empty remains, answer 101.
