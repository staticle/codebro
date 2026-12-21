Pick exactly $k$ items; elegance is the total profit plus the square of the number of distinct categories. With $n \le 10^5$ and profits up to $10^9$, the trap is a DP over items and category count - $O(nk)$ states is too many - or greedily maximizing profit while ignoring that an extra category can outweigh a profit loss.

## The key observation

Sort items by profit descending. The top $k$ maximize total profit but may repeat categories. To gain one distinct category, trade the least profitable redundant item for the most profitable item of a category not yet chosen. Each trade increases the category count by exactly one, and the quadratic term rewards doing so while the profit loss is as small as possible.

## Approach

- Take the first $k$ items: add their profits, record categories in a set, and push profits of same-category duplicates onto a stack (the scan is descending, so the stack top is the smallest duplicate).
- The initial answer is `total + |set|^2`.
- Walk the remaining items in profit order. Skip an item whose category is already chosen, or when no duplicate is available to drop.
- Otherwise add the category, swap out the stacked duplicate, update the total, and recompute the answer.

```text
sort items by profit descending
total = 0; seen = empty set; dup = stack
for (p, c) in items[0..k-1]:
    total += p
    if c in seen: dup.push(p)
    else: seen.add(c)
ans = total + |seen|^2
for (p, c) in items[k..n-1]:
    if c in seen or dup is empty: continue
    seen.add(c)
    total += p - dup.pop()
    ans = max(ans, total + |seen|^2)
return ans
```

Every state on this chain is a genuine size-$k$ selection, so each recorded value is achievable. For a fixed category count $d$, elegance is profit $+ d^2$, so only the maximum profit at $d$ matters. The chain starts at the global maximum-profit selection. Raising the category count costs at least one slot held by a redundant item, and the cheapest slot to free is the lowest-profit duplicate, while the best category to add is the highest-profit unseen-category item - exactly the next eligible item in sorted order. Performing these exchanges in that order yields the best profit for each count reached, and the answer is updated at every count, so the best tradeoff between profit and $d^2$ is recorded.

## Complexity

- **Time:** $O(n \log n)$ for sorting; the set and stack operations are $O(n)$.
- **Space:** $O(n)$ for the set and stack.

## Edge cases

- $k = n$: no remaining items, the initial answer stands.
- All categories distinct: no duplicates, no trades, $d = k$.
- All items one category: $d = 1$ always.
- $k = 1$: answer is the maximum profit plus $1$.
- Large values: the profit total can reach $10^{14}$, so use 64-bit arithmetic.
- Equal profits: any order among them is fine; the swap logic still picks a valid selection.
