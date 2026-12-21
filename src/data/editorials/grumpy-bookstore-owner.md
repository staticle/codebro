For each minute `i`, `customers[i]` customers arrive and they are satisfied unless the owner is grumpy (`grumpy[i] == 1`). The owner can suppress grumpiness for one block of `minutes` consecutive minutes, and we want the maximum satisfied total. The naive trap is trying every window and recomputing the satisfied count inside it from scratch: with `n` up to $2 \cdot 10^4$ that is $O(n \cdot minutes)$, and it is easy to also forget the customers who are satisfied outside the window regardless.

## Approach

Separate the total into a fixed part and a window-dependent part:

1. `base` - customers already satisfied, i.e. the sum of `customers[i]` over minutes with `grumpy[i] == 0`. The technique cannot reduce this, so it is always counted.
2. `gain` - extra customers rescued by the technique. Using it on a window `W` of length `minutes` converts exactly the grumpy minutes in `W`, adding $\sum_{i \in W} customers[i] \cdot grumpy[i]$.

So the task reduces to the maximum-sum window of length `minutes` over the array `customers[i] * grumpy[i]`. Compute the first window directly, then slide it: add the entering minute's contribution and remove the leaving minute's.

```text
base = sum(customers[i] for i where grumpy[i] == 0)
cnt = sum(customers[i] * grumpy[i] for i in 0 .. minutes-1)
best = cnt
for i in minutes .. n-1:
    cnt += customers[i] * grumpy[i]
    cnt -= customers[i - minutes] * grumpy[i - minutes]
    best = max(best, cnt)
return base + best
```

Every legal use of the technique is some window of `minutes` consecutive minutes within the day (`minutes <= n`, so at least one full window exists). For a fixed window the satisfied total is exactly `base + gain(W)`, and the sliding maximum finds the best `gain`. Because every `customers[i]` is nonnegative, `best >= 0`, so "not using" the technique is never better than the best window - it is covered by a window with zero gain.

## Complexity

- **Time:** `O(n)` - one pass for the base sum, one pass for the sliding window.
- **Space:** `O(1)` extra - only the running window sum and the best.

## Edge cases

- `minutes == n`: the window is the whole day, so every customer is satisfied - the answer is the total of `customers`.
- No grumpy minutes: the gain is 0 everywhere and the answer is the total.
- All minutes grumpy: the answer is the sum of the best `minutes`-long block of customers.
- `minutes == 1`: the best single minute is chosen.
- Zero-customer minutes: they contribute nothing but do not disturb the window arithmetic.
- The best window at the very start or very end - the initial window plus the sliding loop cover both.
