We may pick any subset of `nums`, multiply each chosen value by an integer (possibly negative or zero), and add the results. The array is good if some choice gives 1. With $n$ up to $10^5$, enumerating subsets is impossible, and it is a trap to think a pair of coprime numbers or pairwise coprime values is needed - the condition is about the whole array, not any pair.

## Approach

Compute the greatest common divisor of every element. The array is good exactly when that gcd is 1.

```text
g = nums[0]
for v in nums[1..]:
    g = gcd(g, v)
return g == 1
```

The reason is Bezout's identity. For a subset $S$, every integer combination $\sum_{v \in S} c_v v$ is a multiple of $\gcd(S)$, and conversely $\gcd(S)$ itself can be written as such a combination. So a subset can produce 1 if and only if its gcd is 1.

If the gcd of the whole array is 1, then the full set is a subset whose gcd is 1, and Bezout gives multipliers summing to 1 - zero multipliers simply drop elements, so this is allowed. Conversely, if some subset sums to 1, its gcd divides 1, so it is 1; the gcd of the whole array divides every element and therefore divides the subset's gcd, so it is also 1. The two directions match, and the one-line gcd test decides the problem.

## Complexity

- **Time:** $O(n \log M)$ where $M = \max(nums)$ - each gcd costs logarithmic time.
- **Space:** $O(1)$ - a single accumulator.

## Edge cases

- `[1]`: gcd 1, good.
- `[2]`: gcd 2, not good.
- All even numbers: gcd at least 2, not good.
- `[6, 10, 15]`: no two are coprime, but the gcd is 1, so it is good.
- Large values up to $10^9$ only affect the cost of gcd, not the logic.
- A single element is just its own gcd.
