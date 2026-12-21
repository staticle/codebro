Choose at most $k$ projects, each with a required capital and a profit, starting from capital $w$, to maximize the final capital. The only resource is capital and it never decreases, so the trap is sorting projects by profit and attempting ones you cannot afford, or recomputing "which projects are affordable now" by scanning everything in each of the $k$ rounds, which is $O(nk)$.

## The key observation

Among the projects affordable right now, taking the one with the largest profit is always safe. Taking any affordable project only increases capital, and every profit is non-negative, so no choice can make a future project less affordable. If an optimal plan takes a project of profit $p$ now and the affordable maximum $p' \ge p$ later, swap the two: $p'$ is affordable now, and $p$ is still affordable at the later point because capital has only grown, while the capital after both steps is identical. Repeating the swap shows the greedy choice can be part of an optimal plan.

## Approach

Keep two priority queues:

- A min-heap of all projects keyed by `capital[i]` (with `profits[i]` attached).
- A max-heap of the profits of projects that have become affordable.

Each round, move every project whose capital is at most `w` from the first heap into the second, then take the largest profit from the second and add it to `w`. If nothing is affordable, stop - capital can no longer grow. Return `w` after at most $k$ rounds.

```text
q1 = min-heap of (capital[i], profits[i]) for all i
q2 = max-heap
repeat k times:
    while q1 is not empty and q1.min.capital <= w:
        q2.push(q1.pop().profit)
    if q2 is empty: break
    w += q2.pop()
return w
```

After the transfer step of a round, `q2` contains exactly the profits of the unfinished projects affordable with the current `w`: a project enters once when its capital threshold is crossed and never leaves except by being chosen. The exchange argument above shows that adding the maximum profit keeps an optimal completion reachable, so by induction on the number of rounds the final `w` is maximal. Since profits are non-negative, taking a project never hurts, so "at most $k$" is handled by stopping only when nothing is affordable.

## Complexity

- **Time:** $O((n + k) \log n)$ - each project is pushed and popped from `q1` once, and each chosen project is pushed and popped from `q2` once.
- **Space:** $O(n)$ for the two heaps.

## Edge cases

- No project affordable at the start: the first transfer is empty, `q2` is empty, and `w` is returned unchanged.
- $k$ larger than the number of useful projects: the loop stops as soon as nothing is affordable.
- Very large initial capital: every project is transferred in the first round and the top $k$ profits are taken.
- Zero-profit projects: taking them does not change capital but also does not hurt; the max-heap simply may return zeros.
- Ties in profit or capital: heap order is irrelevant because only the maximum matters.
