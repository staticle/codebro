Split the marbles, in order, into exactly `k` non-empty contiguous bags. A bag holding marbles $i..j$ costs `weights[i] + weights[j]`, and the score is the sum over bags. Return the maximum score minus the minimum score over all distributions. Enumerating distributions is exponential, and a DP over (prefix, bags) is $O(nk)$ - unnecessary, because the score has a structure that reduces both extremes to sorting.

## The key observation

A partition into `k` contiguous bags is exactly a choice of $k-1$ cut positions among the $n-1$ gaps. In the score sum, an interior marble is the last element of one bag and the first of the next, so it is counted twice; the two end marbles are counted once. Thus

$$\text{score} = weights[0] + weights[n-1] + \sum_{\text{cuts } c} (weights[c] + weights[c+1]).$$

The endpoint term is identical for every partition, so only the chosen adjacent sums matter.

## Approach

- Build the list of all $n-1$ adjacent sums `weights[i] + weights[i+1]` and sort it.
- The maximum score picks the $k-1$ largest sums; the minimum picks the $k-1$ smallest.
- The difference is the sum of the largest $k-1$ minus the smallest $k-1$; for `k = 1` both are empty and the answer is 0.

```text
arr = sorted(weights[i] + weights[i+1] for i in 0..n-2)
return sum(arr[n-k : n-1]) - sum(arr[0 : k-1])
```

The score identity is a double-counting argument: each cut gap is shared by two bags, and its two marble weights are exactly the end terms those bags contribute. Since any $k-1$ gaps form a valid partition, maximizing (minimizing) the score is maximizing (minimizing) a sum of exactly $k-1$ elements of `arr`, which is achieved by taking the largest (smallest). The sorted prefix and suffix give those, so no other distribution can beat them.

## Complexity

- **Time:** $O(n \log n)$ for the sort.
- **Space:** $O(n)$ for the adjacent sums.

## Edge cases

- `k = 1`: one bag, one distribution, answer 0.
- `k = n`: each marble alone; every adjacent sum is cut, max equals min, answer 0.
- `n = 2`: the single adjacent sum is either chosen or not, answer 0.
- All weights equal: every adjacent sum is equal, answer 0.
- Weights up to $10^9$: a pair sum reaches $2 \cdot 10^9$ and the total answer about $10^{14}$, so the accumulation needs 64-bit arithmetic.
