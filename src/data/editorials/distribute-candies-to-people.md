`candies` candies are handed out to `num_people` people standing in a row. Gift number $k$ (starting at 1) is $k$ candies to person $(k-1) \bmod n$, except that the final gift gives whatever remains. Return the array of length `num_people` that sums to `candies`.

The constraint that matters is the asymmetry between the two limits: up to $10^9$ candies but at most $1000$ people. Simulating candy by candy is too slow, but simulating gift by gift is not: gift sizes grow by one, so after $k$ gifts at most $k(k+1)/2$ candies are spent, and $k \approx \sqrt{2 \cdot candies} \le 45{,}000$ for the maximum input. The naive trap is reaching for closed-form arithmetic to skip whole rounds - it works, but it is fiddly around the partial last round and unnecessary at this scale.

## Approach

1. Allocate `ans` of `num_people` zeros and a gift counter `i = 0`.
2. While candies remain, give `min(candies, i + 1)` to person `i % num_people`, subtract that amount from `candies`, and increment `i`.
3. Return `ans`.

```text
distributeCandies(candies, num_people):
    ans = [0] * num_people
    i = 0
    while candies > 0:
        give = min(candies, i + 1)
        ans[i % num_people] += give
        candies -= give
        i += 1
    return ans
```

At the start of iteration `i`, `ans` holds exactly the distribution produced by the first `i` gifts and `candies` is the unspent remainder. Gift `i + 1` is `i + 1` candies when enough remain, otherwise all of them - and then the loop ends, matching the rule that the last person receives the remainder. The recipient is `i % num_people` because the row cycles in order. By induction the loop maintains the invariant, and it terminates because each iteration spends at least one candy, so the final array is the described distribution.

## Complexity

- **Time:** $O(\sqrt{candies})$ - the loop runs until $k(k+1)/2 \ge candies$, at most about 45,000 iterations of constant work.
- **Space:** $O(num\_people)$ for the answer array, $O(1)$ auxiliary.

## Edge cases

- `candies = 1` - `[1, 0, ...]`, only the first person receives anything.
- `num_people = 1` - the single person receives everything.
- `candies` an exact triangular number - the last gift is full and the remainder hits zero exactly.
- A partial final gift - the current person gets the remainder, possibly less than the previous gift.
- `num_people > candies` - the first `candies` people get 1 candy each.
- Large `candies` - the count of iterations, not of candies, is what matters.
