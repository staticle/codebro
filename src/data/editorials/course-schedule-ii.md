We are given `numCourses` courses numbered `0` to `numCourses - 1` and pairs `[a, b]` meaning course `b` must be finished before course `a`. The task is to return any complete ordering, or an empty array when no ordering exists. The subtle part is direction: the pair is a prerequisite edge `b -> a`, not `a -> b`. With up to 2000 courses and a graph that can be nearly complete, placing courses greedily or walking the graph without tracking cycles both fail; a valid order exists exactly when the prerequisite graph is acyclic.

## Approach

Kahn's topological sort builds the order from the bottom up. Build an adjacency list `g[b]` containing every course that depends on `b`, and an `indegree` counter for each course. Every course with indegree zero has no outstanding prerequisite and is ready, so seed a queue with all of them. Repeatedly pop a ready course, append it to the answer, and for each dependent decrement its indegree; when it reaches zero, enqueue it.

After the queue drains, the answer contains every course if and only if the graph is acyclic. Any course left out belongs to a cycle (or depends on one) and could never become ready, so return an empty array in that case.

```text
g = adjacency lists
indeg = [0] * numCourses
for (a, b) in prerequisites:
    g[b].append(a)
    indeg[a] += 1
order = []
q = all i with indeg[i] == 0
while q not empty:
    i = q.pop()
    order.append(i)
    for j in g[i]:
        indeg[j] -= 1
        if indeg[j] == 0:
            q.append(j)
return order if len(order) == numCourses else []
```

The queue invariant is that it holds exactly the unemitted courses whose prerequisites have all been emitted. Every course appended had indegree zero at that moment, so it is legal. In a DAG at least one source remains among the unemitted nodes, so the process cannot stall early; in a cyclic graph the cycle members keep a positive indegree forever and the final length check catches them. The order is not unique - any queue order is fine, which is why the examples accept several answers.

## Complexity

- **Time:** `O(V + E)` - each course is enqueued once and each prerequisite edge is relaxed once, with `V = numCourses`.
- **Space:** `O(V + E)` for the adjacency list, indegree array and queue.

## Edge cases

- `numCourses = 1` with no prerequisites: `[0]`.
- No prerequisites at all: every course is a source, so any permutation is valid.
- A two-course cycle `[0, 1], [1, 0]`: nothing has indegree zero, answer `[]`.
- Prerequisites pointing at a course with no dependents: it simply sits at the end of the order.
- Disconnected components: each is ordered independently and the results interleave arbitrarily.
