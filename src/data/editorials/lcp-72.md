`supplies` lists the load of each wagon. The convoy is repeatedly shortened: merge the adjacent pair with the smallest combined load into one wagon (leftmost pair on ties) until the length is the original length halved, rounded down. Return the final loads. The trap is reaching for a heap over pair sums: after a merge only the pairs touching the new wagon change, and stale heap entries need invalidation to keep the leftmost-tie rule. With at most 1000 wagons, direct simulation is simpler and fast enough. Another easy slip: the number of merges is $n - \lfloor n/2 \rfloor = \lceil n/2 \rceil$, that is `(n + 1) >> 1`, not `n / 2`.

## Approach

Repeat `(n + 1) >> 1` times:

- scan all adjacent pairs, keeping the first index with the strictly smallest sum (strict `<` preserves the leftmost pair on ties);
- rebuild the array, replacing the chosen pair with its sum and copying every other wagon in order.

```text
for h = (len(supplies) + 1) >> 1 down to 1:
    best = infinity
    k = 0
    for i = 0 .. len(supplies) - 2:
        s = supplies[i] + supplies[i + 1]
        if s < best:
            best = s
            k = i
    next = []
    i = 0
    while i < len(supplies):
        if i == k:
            next.append(best)
            i += 2
        else:
            next.append(supplies[i])
            i += 1
    supplies = next
return supplies
```

The rule is deterministic, so the simulation is exact: after `t` passes the array equals the result of applying the specified merge `t` times. The scan finds the minimum sum and, because it only replaces on a strict improvement, the first index attaining it. The rebuild copies every other wagon in order and inserts the merged load at the pair's position, so adjacency outside the pair is unchanged. After `(n+1) >> 1` merges the length is $n - \lceil n/2 \rceil = \lfloor n/2 \rfloor$, as required.

## Complexity

- **Time:** $O(n^2)$ overall - each pass scans and rebuilds in $O(n)$, and there are $O(n)$ passes.
- **Space:** $O(n)$ for the rebuilt array.

## Edge cases

- `n = 2`: a single merge returning one wagon.
- `n = 3`: two merges, ending with one wagon since length 1 is $3/2$ rounded down.
- All supplies equal: every pair ties and the leftmost is always merged.
- A merge can create a sum larger than either neighbour, changing later minima.
- Loads up to 1000 and 1000 wagons keep sums well inside 32-bit integers.
