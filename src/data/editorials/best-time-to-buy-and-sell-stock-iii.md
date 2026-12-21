Now there are at most two transactions, and they cannot overlap - you must sell before buying again. A tempting but wrong approach is to take the two best independent gains, because the second transaction may have to start after the first ends; splitting the array and running the one-transaction solution on both halves is `O(n^2)`. Instead, track the four states of a two-transaction portfolio in one pass.

## Approach

Scan left to right maintaining four values, each the best profit achievable in a given state using the days seen so far:

- `f1`: holding one share for the first transaction - the best `-buy` price.
- `f2`: first transaction completed - the best `sell - buy`.
- `f3`: holding one share for the second transaction after the first completed - the best `f2 - buy`.
- `f4`: both transactions completed.

Each day updates them in order: `f1 = max(f1, -price)`, `f2 = max(f2, f1 + price)`, `f3 = max(f3, f2 - price)`, `f4 = max(f4, f3 + price)`. Initialise from day 0: `f1 = f3 = -prices[0]`, `f2 = f4 = 0`.

Updating `f1` before `f2` lets a transaction open and close on the same day. That adds zero profit and cannot inflate the answer; it only makes the transition uniform. Any schedule using distinct days is still represented, since holding cash between transactions changes nothing.

```text
f1 = -prices[0]; f2 = 0; f3 = -prices[0]; f4 = 0
for price in prices[1:]:
    f1 = max(f1, -price)
    f2 = max(f2, f1 + price)
    f3 = max(f3, f2 - price)
    f4 = max(f4, f3 + price)
return f4
```

Invariant: after processing day `i`, `fk` is the maximum profit of any strategy on days `0..i` ending in state `k`. For `f1` that is the cheapest buy seen; `f2` either keeps an earlier completed sale or sells today at the best `f1`; `f3` either keeps an earlier second buy or opens one after the best `f2`; `f4` either keeps an earlier second sale or sells today. Induction on the day, together with the fact that every legal two-transaction strategy visits these states in order, makes `f4` optimal. Doing nothing is covered by the zero initial values.

## Complexity

- **Time:** `O(n)` - four constant-time updates per day.
- **Space:** `O(1)`.

## Edge cases

- One day: the loop is skipped, returns `0`.
- Monotonically decreasing: every buy loses, `f4` stays `0`.
- Monotonically increasing `[1,2,3,4,5]`: one transaction is better than two, and `f4` still reaches `4`.
- `[3,3,5,0,0,3,1,4]`: two disjoint gains of `3` each, total `6`.
- A single huge gain after a long decline: `f1` keeps the cheapest price, so the first transaction alone captures it.
