Shift characters of `s` to match `t`, where shifting a letter forward costs `nextCost[letter]` and backward costs `previousCost[letter]`, both wrapping around the alphabet. Sum the cheapest cost per position. Lengths reach 10^5 and costs 10^9, so the total needs 64-bit arithmetic, and a greedy "take the shorter direction" is wrong because the two directions have unrelated prices.

## Approach

For each letter, going forward from `x` to `y` costs the sum of `nextCost` over `x, x+1, ..., y-1` modulo 26; going backward costs the sum of `previousCost` over the letters stepped through from `x` down to `y`. Precompute prefix sums over two copies of the alphabet so each query is a subtraction:

- `nextP[i + 1] = nextP[i] + nextCost[i % 26]`
- `prevP[i + 1] = prevP[i] + previousCost[(i + 1) % 26]` - the cost of stepping from letter `i + 1` down to `i`

Then for a pair `(x, y)`: forward is `nextP[y + (y < x ? 26 : 0)] - nextP[x]`, backward is `prevP[x + (x < y ? 26 : 0)] - prevP[y]`. Add the smaller.

```text
for i in 0..51:
    nextP[i + 1] = nextP[i] + nextCost[i % 26]
    prevP[i + 1] = prevP[i] + previousCost[(i + 1) % 26]
ans = 0
for each pair (a, b) in zip(s, t):
    x = a - 'a', y = b - 'a'
    forward = nextP[y + (y < x ? 26 : 0)] - nextP[x]
    backward = prevP[x + (x < y ? 26 : 0)] - prevP[y]
    ans += min(forward, backward)
return ans
```

The prefix sums telescope to exactly the per-step costs, and wrapping is handled by indexing the doubled copy. Within one position only two pure routes exist - always forward or always backward - and any mixed route changes direction at least once, retracing a segment in both directions; since all costs are non-negative, removing that loop never increases the cost, so the minimum of the two pure routes is optimal. Positions are independent, so summing the per-position minima is optimal overall.

## Complexity

- **Time:** `O(26 + |s|)` - constant preprocessing, one pair per position.
- **Space:** `O(1)` beyond the input (two 53-entry arrays).

## Edge cases

- `x == y`: both routes are 0.
- Wrapping: `a -> z` is one backward step, `z -> a` is one forward step; the doubled prefix handles both.
- Zero costs: a free direction wins immediately.
- Huge costs: the answer can reach about 2.5 * 10^15, so accumulate in 64-bit (Python ints are fine).
- `s == t`: answer 0.
- Direction choice is per character and independent; do not share a decision across positions.
