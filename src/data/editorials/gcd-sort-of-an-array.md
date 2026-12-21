You may swap two elements whenever their gcd exceeds 1, as often as you like, and must decide whether the array can become non-decreasing. The operation is not local and gcd is not transitive: 7 cannot swap with 3, but 7 can swap with 21 and 21 with 3, so 7 and 3 can exchange positions through a chain. Checking adjacent gcds, or whether each misplaced value shares a factor with its neighbour, misses exactly those chains. Values go up to 10^5, which suggests factoring and union-find.

## The key observation

Think of each value as a node, with an edge between two values when they share a prime factor. Swaps are allowed along edges, and transpositions along a connected graph generate every permutation of that component's vertices. So elements can be permuted arbitrarily within a component - and only within it.

## Approach

- Sieve the distinct prime factors of every value up to `max(nums)`: for each `i` from 2, if `i` has no recorded factor it is prime, and `i` is appended to the factor list of each multiple.
- Union-find over values. For each `x` in `nums`, union `x` with each of its prime factors.
- Sort a copy of `nums`.
- For each position `i` where `nums[i] != sorted[i]`, require `find(nums[i]) == find(sorted[i])`; return `false` on the first mismatch.
- Return `true`.

```text
build prime factor lists up to max(nums) by sieve
dsu over 0 .. max(nums)
for x in nums:
    for p in factors[x]:
        union(x, p)
s = sorted(nums)
for i in 0 .. n-1:
    if nums[i] != s[i] and find(nums[i]) != find(s[i]):
        return false
return true
```

Necessity: a swap exchanges two values in the same component, so the values that can ever occupy position `i` are exactly the component of the original `nums[i]`; if the sorted value there belongs to another component, sorting is impossible. Sufficiency: when every position pairs its value with a sorted value in the same component, then for each component the multiset of its values equals the multiset of sorted values assigned to its positions. Since all permutations within a component are reachable, each value can be moved to its sorted position. Values already in place need no check - they can simply stay.

## Complexity

- **Time:** `O(M log log M + n log n)` for the sieve, the unions (each value has at most 6 distinct prime factors under 10^5), and the sort, where `M = max(nums)`.
- **Space:** `O(M)` for the factor lists and the DSU.

## Edge cases

- Already sorted: returns `true` without any swap.
- A single element: `true`.
- `[5, 2, 6, 2]`: 5 is isolated and misplaced, so `false`.
- Distinct primes everywhere: sortable only if already sorted.
- Duplicate values: each copy is checked at its own position, and duplicates in one component are interchangeable.
- `[4, 2]`: gcd 2, so one swap sorts it - both share the factor 2.
