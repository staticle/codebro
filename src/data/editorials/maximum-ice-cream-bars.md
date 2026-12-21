We have a list of bar prices and a fixed number of coins, and we want the largest number of bars we can buy. Each bar costs its price, prices are positive, and the buying order is irrelevant.

The naive trap is to treat this as a subset problem or a knapsack-style DP, or to sort descending and grab expensive bars first. With $n = 10^5$ and a total cost that can reach $10^{10}$, subset search is hopeless, and buying an expensive bar can only reduce how many cheap ones fit.

## The key observation

Every bar counts the same toward the answer, but costs differ. If a set of $m$ bars is affordable, replacing any bar in it by a cheaper one keeps it affordable. So the cheapest $m$ bars are the easiest $m$ bars to afford: an optimal purchase is always a prefix of the prices sorted ascending.

## Approach

Sort `costs` ascending, then walk the sorted list with the remaining budget. If the next bar costs more than the coins left, stop - every later bar is at least as expensive, so nothing more is affordable. Otherwise pay for it, decrease the budget, and count it. If the walk reaches the end, every bar was bought. The reference implementations use the language's comparison sort; since prices are bounded by $10^5$, a counting sort produces the same ascending order in linear time, which is the counting-sort route the statement asks for, and the greedy that follows is identical.

```text
sort costs ascending
bought = 0
for c in costs:
    if coins < c: break
    coins -= c
    bought += 1
return bought
```

Suppose the greedy buys $m$ bars. Their total cost is the sum of the $m$ cheapest prices, and it is within the budget, so $m$ is achievable. Any other set of $m$ bars costs at least as much, so no larger count can be achieved more cheaply. The greedy stops at bar $m+1$ only when the remaining coins are less than its price, which is at most every later price; hence no affordable bar is left, and the cheapest $m+1$ bars already exceeded the budget. The returned count is therefore maximal.

## Complexity

- **Time:** $O(n \log n)$ for the comparison sort plus $O(n)$ for the walk. A counting-sort variant is $O(n + C)$ with $C = \max(costs) \le 10^5$.
- **Space:** $O(1)$ auxiliary beyond the input for an in-place sort; counting sort uses $O(C)$ counts.

## Edge cases

- `coins` below the cheapest bar: returns 0.
- Budget covers every bar: returns $n$; the loop simply ends.
- Many bars with the same price: each is paid for individually.
- `coins` is at most $10^8$ while the total price can reach $10^{10}$: use a wide enough type in fixed-width languages.
- One bar, affordable or not: returns 1 or 0.
