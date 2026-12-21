A row of cards is worth `cardPoints`; in each step you take the first or the last remaining card, and you must take exactly `k`. Maximize the total.

The naive trap is a full interval DP - $O(nk)$ states for $n = 10^5$ - or enumerating every sequence of left/right choices, which is exponential. The constraint that saves us is that the taken cards are always a prefix plus a suffix: the only decision that matters is how many cards came from the left.

## The key observation

Any play with $i$ cards taken from the left and $k-i$ from the right takes exactly the first $i$ cards and the last $k-i$ cards - the order of the interleaving does not change the set. So there are only $k+1$ candidate sums, and adjacent candidates differ by a single swap.

## Approach

1. Start with $i = 0$: sum the last $k$ cards.
2. Repeatedly trade the rightmost card of the current window for the next card on the left: add `cardPoints[i]` and subtract `cardPoints[n-k+i]`.
3. Track the maximum after each trade, covering $i = 0 \ldots k$.

```text
s = sum(cardPoints[n-k .. n-1])
best = s
for i = 0 .. k-1:
    s += cardPoints[i] - cardPoints[n-k+i]
    best = max(best, s)
return best
```

After $i$ trades the window is `cardPoints[0..i-1]` plus `cardPoints[n-k+i..n-1]`, which has exactly $k$ cards and corresponds to taking $i$ from the left. Induction on $i$ gives this invariant directly: each trade removes the last suffix card and adds the next prefix card. Since every valid play corresponds to some $i$ in $0 \ldots k$, the maximum of the $k+1$ window sums is the maximum obtainable score. No candidate is missed and none is invalid.

## Complexity

- **Time:** $O(k)$ - the initial suffix sum and the $k$ swaps each cost constant amortized work; $O(n)$ in the worst case $k = n$.
- **Space:** $O(1)$ - a running sum and the best answer.

## Edge cases

- `k == n`: the initial window is the whole array, and every swap replaces a card with itself ($n-k = 0$), so the answer is the total sum.
- `k == 1`: the answer is `max(cardPoints[0], cardPoints[n-1])`.
- Single card (`n == k == 1`): the loop is empty and the sum is returned.
- All cards equal: every candidate ties; any answer path returns the same value.
- Huge right side versus left side, like `[1,2,3,4,5,6,1]` with `k = 3`: starting from the three right cards (12) is already optimal and the swaps only decrease it.
- Ties between prefix-heavy and suffix-heavy plays: both are enumerated, and `max` keeps the same value.
