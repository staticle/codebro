`n` and `m` have the same number of digits. Each move changes one digit of `n` by 1, and `n` must never be prime - not at the start, not at the end, not in between. The cost is the sum of every value `n` takes, including the start and the end. The trap is a plain DFS over moves: the graph has cycles and many paths, so without a shortest-path structure it explodes.

## The key observation

Every move enters a number whose value is the cost it adds, and all such costs are positive. The state is just the current number, so this is a weighted shortest-path problem on the graph of non-prime numbers, and Dijkstra from `n` settles each number at its minimum total cost. The answer is the distance to `m`, or `-1` when `n` or `m` is prime or `m` is unreachable.

## Approach

- Sieve the primes up to `10^5` (numbers stay below `10^4` here, but the sieve is cheap).
- If `n` or `m` is prime, return `-1`.
- Push `(cost = n, cur = n)` - the start counts toward the sum.
- Pop the smallest; skip settled entries; return the cost when `cur == m`.
- For each digit, try `+1` (if below 9) and `-1` (if above 0, and never `1 -> 0` in the leading position).
- Push the neighbor when it is composite and the new cost improves the distance.

```text
if n is prime or m is prime: return -1
dist[n] = n
pq = [(n, n)]
while pq not empty:
    (cost, cur) = pop minimum
    if cur == m: return cost
    if cur is settled: continue
    settle cur
    for each digit position i of cur:
        for next = cur with digit i increased (if < 9) or decreased (if > 0, no leading zero):
            if next is not prime and cost + next < dist[next]:
                dist[next] = cost + next
                pq.push((cost + next, next))
return -1
```

All edge weights - the value of the entered number - are positive, so Dijkstra's greedy settling is exact: when `m` is popped, no cheaper path remains. The graph edges are exactly the legal operations, and admitting only composite nodes enforces "never prime" at every step, with the start and target checked up front. The distance includes the start (`dist[n] = n`) and each visited value, matching the cost definition. If the queue empties, no composite-only path exists.

## Complexity

- **Time:** `O(V log V)` with `V <= 10^4` numbers and at most 8 moves per number.
- **Space:** `O(V)` for distances, heap and sieve.

## Edge cases

- `n == m`: the cost is `n` itself, since the start is popped immediately.
- `n` or `m` prime: `-1` before any search.
- Trapped composites such as `4` or `6`, surrounded by primes: `-1`.
- Leading zero: decreasing the first digit from 1 to 0 is forbidden; other leading decrements are fine.
- Digits at 0 or 9 have no move in that direction.
