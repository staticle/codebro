We have an array of unique positive integers and build a graph on them: two numbers are joined when they share a factor greater than 1. The task is the size of the largest connected component. With up to 2·10^4 numbers and values up to 10^5, the naive approach - testing every pair with `gcd` - is quadratic and hopeless. The important structural fact is that sharing a factor is transitive through the factor itself: if `a` and `b` are both divisible by `d`, they are directly adjacent, and all numbers divisible by `d` belong together. So instead of comparing numbers pairwise, we can union each number with its own divisors.

## The key observation

A number's divisors act as junction points. If every divisor `d > 1` of every `v` in `nums` is unioned with `v`, then any two numbers sharing a factor land in the same set, and no two numbers without a shared factor are merged: a chain of unions only ever passes through a divisor common to the numbers on both sides of it.

## Approach

Use a union-find over the integer range `0 .. max(nums)`, so values and factors can be nodes directly.

- For each `v` in `nums`, trial-divide by `i` from 2 while `i <= v / i`. When `i` divides `v`, union `v` with `i` and with `v / i`.
- Every divisor greater than 1 appears this way: divisors up to the square root as `i`, and larger ones as the cofactor `v / i`.
- Finally, `find` each original number, count how often each root occurs, and return the maximum count.

```text
uf = union-find of size max(nums) + 1
for v in nums:
    i = 2
    while i <= v / i:
        if v % i == 0:
            union(v, i)
            union(v, v / i)
        i += 1
count = map from root to size
for v in nums:
    count[find(v)] += 1
return max(count.values())
```

## Correctness

If two numbers `a` and `b` share a factor `d > 1`, pick a prime `p` dividing `d`. Both are divisible by `p`, and `p` is a divisor of each, so both are unioned with `p` and end in one set. Conversely, whenever a union merges a number `v` with a divisor `d > 1`, they share the factor `d`; a set built from such unions is a connected component of the original graph, because any two numbers in it are linked by a chain where each link shares a factor. Hence the union-find partition is exactly the graph's connected components, and counting occurrences of each root over `nums` and taking the maximum gives the largest component. The value 1 has no divisor above 1, so it remains alone, which is correct.

## Complexity

- **Time:** `O(n sqrt(V) + V + n α(V))` where `V = max(nums)` - trial division costs at most `sqrt(v)` per number, union-find operations are near constant with path compression.
- **Space:** `O(V)` for the parent array, plus `O(n)` for the component counts.

## Edge cases

- A single number: answer 1.
- `1` in the array: it forms its own component of size 1.
- All numbers prime and distinct: every component has size 1, answer 1.
- A prime and its multiple: both divisible by the prime, so they merge.
- All numbers sharing a common factor: one component of size `n`.
- Maximum value 10^5: the parent array stays small, and trial division is at most about 316 iterations per number.
