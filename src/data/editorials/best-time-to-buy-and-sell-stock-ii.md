With unlimited transactions and at most one share held at a time, we want the maximum total profit. Trying every buy/sell pair is `O(n^2)`, and peak-picking greedy needs lookahead, so neither is the right frame.

## The key observation

Profit telescopes. Buying at `a` and selling at `b` earns `b - a`, which is the sum of the day-to-day changes over the holding period. Holding through a rise earns exactly that rise; holding through a fall loses exactly that fall. So any strategy's profit is a sum of signed daily changes over the days it holds, and it can never exceed the sum of the positive changes.

That bound is achievable: hold on exactly the days where the price rises. Equivalently, whenever tomorrow is more expensive, not selling today is never worse than selling and rebuying tomorrow, so every upward edge can be harvested.

## Approach

One pass over adjacent pairs, adding `max(0, prices[i] - prices[i-1])`.

```text
profit = 0
for i = 1..n-1:
    if prices[i] > prices[i-1]:
        profit += prices[i] - prices[i-1]
return profit
```

Upper bound: partition any strategy's holding days into maximal intervals. Each interval's profit is the sum of the daily changes inside it, at most the sum of the positive changes inside it. The intervals are disjoint, so the total is at most the sum of all positive changes. Lower bound: buying before every rise and selling after it is legal - one share at a time - and earns exactly that sum. Hence the sum is optimal.

## Complexity

- **Time:** `O(n)` - a single pass.
- **Space:** `O(1)`.

## Edge cases

- Strictly falling prices: no positive change, answer `0` (never buy).
- A single day: the loop body never runs, answer `0`.
- Equal adjacent prices: they contribute `0`.
- Strictly rising prices: the answer is `prices[n-1] - prices[0]`, the same as one long hold.
- Zero prices: a buy at `0` and later sell is captured like any other rise.
