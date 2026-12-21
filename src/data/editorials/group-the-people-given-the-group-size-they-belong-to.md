There are `n` people with unique IDs `0..n-1`, and `groupSizes[i]` says how large person `i`'s group must be. Return any partition of everyone into groups that respects those sizes. With `n <= 500`, the naive trap is building groups incrementally - for each person, searching existing groups for one that has the same size and still has room - which is `O(n^2)` bookkeeping for no reason. The key observation is that people who ask for the same group size are interchangeable: any `size` of them form a valid group. So bucket IDs by requested size and cut each bucket into chunks.

## Approach

1. Create a map from group size to a list of person IDs.
2. Scan `groupSizes` once; append person `i` to the bucket for `groupSizes[i]`.
3. For each bucket `(size, ids)`, slide a window of length `size` across `ids` and emit every chunk.
4. Return the collected chunks.

```text
buckets = empty map
for i, size in enumerate(groupSizes):
    buckets[size].append(i)

result = []
for size, ids in buckets:
    for start in range(0, len(ids), size):
        result.append(ids[start : start + size])
return result
```

Each person lands in exactly one bucket and then in exactly one chunk, so nobody is duplicated or dropped. Every chunk emitted for bucket `size` contains exactly `size` people, all of whom requested a group of that size, so each chunk is a valid group. The input is guaranteed to have a solution, which means the number of people requesting size `size` is a multiple of `size` - otherwise those people could not be fully partitioned into groups of that size - so the final chunk of every bucket is full rather than a short leftover. The order of buckets and the order within a bucket are irrelevant, which is why any valid answer is acceptable.

## Complexity

- **Time:** `O(n)` - one pass to bucket everyone, then slicing touches each ID once.
- **Space:** `O(n)` for the buckets and the output, which contains all `n` people.

## Edge cases

- Size `1`: every person is alone, and each chunk is a single-element group.
- Everyone requests the same size: one bucket, cut into equal chunks.
- Mixed sizes interleaved in the array: buckets make the order irrelevant.
- `n = 1`: the only person has size `1`, and the answer is `[[0]]`.
- Many distinct sizes: the map handles each independently; no group mixes sizes.
- A group size equal to `n`: everyone ends up in one group.
- The guaranteed solution means no bucket is left with an incomplete chunk; if the input were invalid, the last slice could be short.
