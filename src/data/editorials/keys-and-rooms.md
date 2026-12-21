Every room starts locked except room `0`, and `rooms[i]` lists the keys waiting inside room `i`. A room can be entered exactly when we hold its key, and keys are one-way: visiting room `i` hands us the keys inside it, but nothing grants access to `i` except a key found somewhere else. Return whether all `n` rooms can be visited.

The trap is to treat this as a counting problem - check that every room number appears somewhere in `rooms` - or to follow a single chain and assume it covers everything. Keys can point backwards (room `1` may hold key `0`), so the graph has cycles, and a room can be listed as a key only from a room that is itself unreachable. The only reliable question is reachability from room `0`.

## Approach

Model the rooms as a directed graph: an edge `i -> j` for every key `j` in `rooms[i]`. A room is visitable if and only if it is reachable from `0`. The reference runs a recursive depth-first search from `0`, keeping a set of visited rooms:

1. `dfs(i)` returns immediately if `i` is already visited.
2. Otherwise mark `i` visited and recurse into every key in `rooms[i]`.
3. After the search, compare the size of the visited set with `n`.

```text
vis = empty set
dfs(0)

dfs(i):
    if i in vis: return
    add i to vis
    for j in rooms[i]:
        dfs(j)
```

Soundness: every room added to `vis` is enterable from `0`. Room `0` is unlocked by definition, and if `i` is enterable then any room `j` whose key lies in `i` is enterable too - walk to `i`, pick up the key, open `j`. By induction along the DFS call chain, all of `vis` is enterable. Completeness: if a room is reachable from `0`, take a key path $0 \to \dots \to j$. DFS marks `0`, and for every marked room it explores all of that room's keys, so it eventually marks each room on the path, including `j`. Hence `vis` is exactly the reachable set, and `len(vis) == n` is exactly the condition that all rooms can be visited.

## Complexity

- **Time:** $O(n + K)$, where $K = \sum_i |rooms[i]| \le 3000$ - each room is marked once and each key is examined once from its room.
- **Space:** $O(n)$ for the visited set, plus $O(n)$ recursion depth in the worst case (a chain of rooms).

## Edge cases

- `rooms = [[1],[2],[3],[]]` - the chain visits all four rooms, `true`.
- `rooms = [[1,3],[3,0,1],[2],[0]]` - room `2`'s only key is inside room `2`, `false`.
- A key to an already visited room (including key `0` found later) is harmless: the visited check stops the cycle.
- `rooms[0]` empty with `n > 1` - only room `0` is reachable, `false`.
- Duplicate keys across different rooms - the set records each room once.
- A long chain of about a thousand rooms stresses recursion depth; an explicit stack is equivalent.
