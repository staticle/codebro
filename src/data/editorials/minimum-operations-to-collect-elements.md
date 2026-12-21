Each operation removes the last element of `nums` and adds it to a collection. Return the minimum number of operations needed to have collected all of `1, 2, ..., k`. The array is small (at most 50), and the input guarantees the elements exist. The naive trap is to scan from the front or to count total occurrences of each needed value: operations only ever take a suffix, so what matters is the shortest suffix that already contains everything.

## The key observation

After `t` operations the collection is exactly the last `t` elements of `nums`. So the answer is the smallest `t` such that the suffix `nums[n-t .. n-1]` contains every value from `1` to `k`. Equivalently, scan from the right and stop as soon as all `k` distinct needed values have been seen.

## Approach

Keep a boolean array of size `k` marking which needed values have been seen, and a counter of how many distinct ones that is. Walk `i` from `n - 1` down to `0`. Values above `k` and repeats of an already-seen value are ignored; otherwise mark and increment the counter. When the counter reaches `k`, return `n - i`, the length of the suffix already consumed.

```text
seen = [false] * k
count = 0
for i = n-1 down to 0:
    x = nums[i]
    if x > k or seen[x - 1]: continue
    seen[x - 1] = true
    count += 1
    if count == k: return n - i
```

## Correctness

The loop returns at the first index `i` (scanning right to left) at which the suffix starting at `i` contains all of `1..k`. Any smaller number of operations would expose a shorter suffix, which is a subset of this one and therefore misses at least one needed value - precisely the value that first completed the set. Any suffix containing all needed values is sufficient, since the collection after those operations is that suffix and the operations can stop there. The guarantee that `1..k` all appear means the loop always returns.

## Complexity

- **Time:** `O(n + k)` - one pass over `nums`, plus a `k`-sized array.
- **Space:** `O(k)` for the seen markers.

## Edge cases

- `k = 1`: the answer is the distance from the end to the last `1`.
- Duplicates: only the first copy seen from the right counts.
- Values greater than `k`: irrelevant and skipped.
- All needed values near the front: the answer is close to `n`, possibly exactly `n`.
- A needed value appearing only at the last position: the scan stops immediately with one operation.
