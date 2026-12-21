Pick the maximum number of transactions to perform, in order and skipping allowed, so the running balance — starting at $0$ — never goes negative. With $n$ up to $10^5$ and values up to $10^9$, any DP over balance is out of the question, and the greedy "keep positives, skip negatives" fails because skipping is only allowed in order and an early small negative can be the cheaper thing to drop than a later arrangement suggests. The reference solution is the standard repair greedy: take everything, then undo the worst choice whenever a prefix goes negative.

## Approach

Keep a min-heap of the transactions taken so far and their running sum. Add each transaction; while the sum is negative, pop the smallest taken value and subtract it from the sum, counting one fewer performed transaction. A popped value is strictly negative (the minimum of a set with negative sum), so each pop raises the balance and the loop terminates.

```text
heap = min-heap
s = 0
ans = n
for x in transactions:
    s += x
    push x onto heap
    while s < 0:
        y = pop minimum from heap
        s -= y
        ans -= 1
return ans
```

Correctness has two halves. Feasibility: after each repair loop every prefix of the kept set has sum at least $0$. Removing a transaction at position $p$ leaves prefix sums ending before $p$ untouched and raises those ending at or after $p$ by $-y > 0$, so previously valid prefixes stay valid, and the loop only stops once the last prefix is non-negative. Optimality is an exchange argument: when the balance dips negative, the kept set's sum is negative, so any feasible set must have skipped at least one transaction from it; skipping the smallest-valued one recovers the most balance per dropped transaction and leaves every later prefix at least as high as any same-size alternative could, so by induction over the prefix the kept count is never smaller than any feasible set's. (The undo count indeed equals the minimum number of removals.)

## Complexity

- **Time:** $O(n \log n)$ — each transaction is pushed once and popped at most once.
- **Space:** $O(n)$ for the heap.

## Edge cases

- All transactions negative: every one is popped, the answer is $0$ (`[-1,-2,-3]`).
- `[2,-5,3,-1,-2]` gives $4$: the $-5$ is undone, everything else survives.
- `[3,-2,3,-2,1,-1]` never dips below zero, so all $6$ are kept.
- A zero transaction is never the one popped while the sum is negative (the minimum would be strictly negative), so harmless zeros survive.
- A single positive transaction gives $1$; a single negative gives $0$.