Implement a small file-sharing service: users join and receive the smallest free positive ID, leave and free that ID, and request chunks - a request returns the sorted IDs of every current owner, and a successful request also gives the chunk to the requester. With up to `10^4` operations, `10^5` chunks and at most 100 chunks per join, the trap is linear scans: scanning all IDs for the smallest free one, or all users for every request, turns the workload quadratic.

## Approach

Keep three indexes:

- **Free IDs:** a min-heap plus a counter `nextID`. `join` pops the smallest freed ID if the heap is non-empty, otherwise takes `nextID` and increments it; `leave` pushes the ID back. That is the "smallest positive integer not taken" rule in `O(log U)`.
- **User to chunks:** a map from user ID to the set of chunks that user owns. `join` fills it from `ownedChunks`, `leave` walks it for cleanup, and a successful request inserts the chunk.
- **Chunk to owners:** for each chunk `1..m`, a sorted set of user IDs. `join` inserts the user into every owned chunk, `leave` removes them, and `request` reads the set in ascending order.

For `join` the reference keeps exactly the first two structures - a pool of released IDs, a running counter and the per-user chunk map - and the same indexes extend to the other operations:

```text
join(owned):
    id = freeHeap non-empty ? pop(freeHeap) : nextID++
    userChunks[id] = set(owned)
    for c in owned: chunkOwners[c].insert(id)
    return id

leave(id):
    for c in userChunks[id]: chunkOwners[c].erase(id)
    userChunks.erase(id)
    push(freeHeap, id)

request(id, chunk):
    owners = chunkOwners[chunk]        # already sorted
    if owners non-empty:
        owners.insert(id)
        userChunks[id].insert(chunk)
    return owners as a list
```

The heap always contains exactly the IDs that were assigned and then released, and `nextID` is one past every ID ever assigned, so the popped minimum - or `nextID` when nothing was released - is precisely the smallest positive ID not in use. Owner sets mirror the users' chunk sets on every join, leave and grant, so a request returns exactly the current owners, sorted by the set's order, and granting on a non-empty answer keeps both indexes consistent.

## Complexity

- **Time:** `join` and `leave` cost `O(c log(m + U))` for `c` owned chunks; `request` costs `O(o)` to copy the `o` owners plus logarithmic updates.
- **Space:** `O(m + total ownership)` - bounded by the sum of `ownedChunks` lengths over all joins.

## Edge cases

- A user joining with no chunks still gets an ID.
- Reusing the smallest freed ID, not the most recently freed one.
- Requesting a chunk you already own: you appear in your own owner list.
- Requesting a chunk nobody owns: empty list and no grant.
- `m = 1`, and repeated join/leave cycles that exhaust and refill the ID space.
