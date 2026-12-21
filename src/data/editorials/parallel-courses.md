Courses are vertices of a prerequisite DAG, and a semester can contain any set of courses whose prerequisites are all finished. The minimum number of semesters is the length of the longest prerequisite chain - not the number of courses, and not the depth of an arbitrary traversal order. A cycle means some courses can never be taken. With `n` and the edge count up to 5000, a topological sweep is linear.

## Approach

- Build adjacency `g` and `indegree` from `relations`, converting to 0-based labels.
- Put every course with indegree 0 in a queue.
- Process the queue in rounds: each round increments the semester counter and consumes exactly the courses currently queued.
- For each course, decrement the remaining-course counter and decrement the indegree of its successors; push successors that reach 0.
- After the rounds, return the semester count if every course was processed, otherwise `-1`.

```text
g = adjacency lists; indeg = [0] * n
for (prev, nxt) in relations:
    g[prev-1].append(nxt-1)
    indeg[nxt-1] += 1
q = all i with indeg[i] == 0
ans = 0; remaining = n
while q is not empty:
    ans += 1
    for each i in the current q (snapshot its size):
        pop i; remaining -= 1
        for j in g[i]:
            indeg[j] -= 1
            if indeg[j] == 0: push j
return remaining == 0 ? ans : -1
```

A course enters the queue exactly when its last prerequisite has been processed, so every course in one round is legal for that semester: all its prerequisites were processed in earlier rounds. Conversely, any course processed in round `r` sits at the end of a prerequisite chain of at least `r` courses, because each round strips one layer - so no schedule can finish in fewer than `ans` semesters, and the sweep achieves `ans`. If a cycle exists, its courses' indegrees never reach 0, `remaining` stays positive, and `-1` is returned. Processing round by round is essential: draining the queue without rounds would count courses, not semesters.

## Complexity

- **Time:** `O(n + E)` - each course and edge is handled once.
- **Space:** `O(n + E)` for the graph, indegrees and queue.

## Edge cases

- A cycle (second example): `-1`.
- No relations: every course is available at once, answer 1.
- Disconnected chains: rounds run in parallel, so the answer is the longest chain.
- A course with several prerequisites waits for the last one.
- `n = 1` with no relations: 1 semester.
- Duplicate pairs cannot occur per the constraints.
