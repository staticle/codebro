`capacity[i]` and `rocks[i]` describe each bag, and we may distribute `additionalRocks` rocks to maximize how many bags end up exactly full. With $n$ up to $5 \cdot 10^4$ and values up to $10^9$, we cannot enumerate distributions or subsets. The only thing that matters about a bag is its free space, `capacity[i] - rocks[i]`: filling a bag with small free space is always at least as good as filling one with large free space. The trap is sorting by capacity instead of by remaining space, which ignores how full each bag already is.

## Approach

1. Turn `capacity` into free space by subtracting `rocks[i]` from `capacity[i]` in place.
2. Sort the free spaces ascending.
3. Walk the sorted spaces, subtracting each from `additionalRocks`.
4. When the subtraction makes `additionalRocks` negative, the current bag cannot be filled, so return its index - exactly the number of bags filled so far.
5. If the walk completes, every bag is full: return $n$.

Bags with zero free space are already full and cost nothing, so they are consumed first and counted for free. Rocks left over after all bags are full are simply unused, which the problem allows.

```text
for i in 0 .. n-1:
    space[i] = capacity[i] - rocks[i]
sort space ascending
for i in 0 .. n-1:
    additionalRocks -= space[i]
    if additionalRocks < 0:
        return i
return n
```

Correctness: a set of bags can be filled exactly when the sum of their free spaces is at most `additionalRocks`. Among all $k$-element sets, the $k$ smallest spaces have the minimum sum, so if any $k$ bags can be filled, the $k$ cheapest can. The loop fills bags in ascending cost until the budget would go negative, so it fills exactly the largest $k$ with $\sum_{i<k} space[i] \le additionalRocks$, and returns either that $k$ or $n$ when everything fits. No larger $k$ is feasible, so this is the maximum.

## Complexity

- **Time:** `O(n log n)` - the sort dominates; the walk is linear.
- **Space:** `O(1)` extra - the spaces live in the given `capacity` array and are sorted in place (the sort itself may use `O(log n)` stack).

## Edge cases

- A bag already full: free space 0, always counted.
- `additionalRocks` larger than the total free space: returns $n$.
- Budget exactly equal to the first $k$ spaces: the loop keeps going through zero-cost bags and only stops at a positive space, so the correct count is returned.
- One bag: either 0 or 1.
- `rocks[i] == capacity[i]` for every bag: all bags are full immediately.
