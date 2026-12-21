`n` people, numbered `0 .. n-1`, meet in pairs at given times. Person `0` knows a secret and shares it with `firstPerson` at time `0`. Whenever two people meet and either knows the secret, both know it afterwards. Sharing is instantaneous, so within one timestamp a person can learn the secret in one meeting and pass it on in another. Return everyone who knows the secret at the end.

The naive trap is to sort the meetings and propagate one at a time - within equal timestamps the order in the input is meaningless, and a person informed by the last meeting of a timestamp could still have informed someone in the first (example 3). The opposite trap is a plain BFS over the whole meeting graph ignoring time: it would let a person who met someone before that someone learned the secret become informed retroactively.

## The key observation

Time only moves forward, and all meetings with the same timestamp happen "at once". So process meetings grouped by time: inside one group, the secret spreads along every meeting edge transitively, since a chain of same-time meetings can pass it along in zero time. Between groups nothing else changes. That is exactly a BFS over the group's graph, seeded with everyone already informed.

## Approach

The reference marks `vis[0] = vis[firstPerson] = true`, sorts `meetings` by time, and walks the sorted array in equal-time blocks `[i, j]`:

1. Build an adjacency map from the meetings in the block and collect the participants in a set.
2. Initialize a queue with participants that are already informed.
3. Run BFS, marking and enqueueing every newly reached neighbor.
4. Advance `i = j + 1`.

At the end, scan `vis` and return the marked indices.

```text
vis[0] = vis[firstPerson] = true
sort meetings by time
i = 0
while i < m:
    j = i
    while j + 1 < m and meetings[j+1].time == meetings[i].time: j += 1
    g = graph from meetings[i..j]; s = its participants
    q = [u in s if vis[u]]
    while q not empty:
        u = pop(q)
        for v in g[u]:
            if not vis[v]:
                vis[v] = true
                push(q, v)
    i = j + 1
return [u for u in 0..n-1 if vis[u]]
```

The invariant is that after processing all blocks with time at most `t`, `vis` is exactly the set of people who know the secret once every meeting up to time `t` has happened. Initially only `0` and `firstPerson` are informed. Within a block, a person can be informed through any chain of same-time meetings, so precisely the connected components of the block's graph that contain a previously informed participant become informed; someone outside those components cannot learn the secret at this time. The induction step preserves the invariant, and the final scan enumerates the answer in increasing order (the problem accepts any order).

## Complexity

- **Time:** $O(m \log m)$ for the sort plus $O(m)$ total BFS work, $m = |meetings|$.
- **Space:** $O(n + m)$ - the `vis` array and the per-block graph, rebuilt for each timestamp.

## Edge cases

- A block with no informed participant changes nothing.
- All meetings at one time: the whole connected component of `0` and `firstPerson` is informed.
- A person attends several meetings at the same timestamp - BFS handles all of them together.
- People with no meetings at all are never informed and stay out of the answer.
- `firstPerson` may meet nobody; `0` and `firstPerson` still know the secret.
