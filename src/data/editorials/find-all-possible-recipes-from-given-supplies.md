Each recipe can be cooked when all of its ingredients are available; supplies are available from the start with infinite copies, and a cooked recipe becomes an ingredient for other recipes. Return every recipe that can eventually be cooked, in any order. Recipes may depend on each other, and two recipes may even contain each other - a DFS that follows ingredients blindly loops forever on such a cycle. The dependency structure is a directed graph, and Kahn's topological algorithm handles chains and cycles uniformly.

## The key observation

Treat each ingredient as a node with an edge to every recipe that needs it. A recipe is cookable exactly when all its incoming ingredients are available, so its "missing count" starts at the number of its ingredients and drops by one whenever one of them becomes available. Supplies seed the process; a recipe whose count reaches zero becomes available itself and may unlock further recipes. Nodes on a cycle never reach zero, which is exactly the desired answer for mutually dependent recipes.

## Approach

- Build `g[ingredient]` = list of recipes that use it, and `indeg[recipe] = len(ingredients[i])` (each ingredient list has no duplicates).
- Initialize a queue with every `supplies` entry.
- Pop an available item and, for each recipe depending on it, decrement its count; if it becomes zero, append it to the answer and push it onto the queue.
- Return the answer list.

```text
g = { }
indeg = { }
for a, b in zip(recipes, ingredients):
    for v in b:
        g[v].append(a)
    indeg[a] += len(b)

q = copy of supplies
ans = []
while q is not empty:
    i = q.pop_front()
    for j in g[i]:
        indeg[j] -= 1
        if indeg[j] == 0:
            ans.append(j)
            q.push_back(j)
return ans
```

The invariant is that every item pushed on the queue is available, and `indeg[r]` equals the number of ingredients of `r` not yet available. Supplies are available initially. When a recipe's count hits zero, all its ingredients have been processed and were available, so cooking it is justified - and it can then serve as an ingredient itself. Conversely, any cookable recipe appears in some valid cooking order, and induction along that order shows it is eventually pushed: each of its ingredients is either a supply or an earlier recipe, so its count reaches zero. A recipe on a dependency cycle keeps a positive count and is never returned, and a supply that no recipe uses simply does nothing.

## Complexity

- **Time:** `O(V + E)` - each ingredient mention is processed once, where `V` counts recipes, ingredients and supplies and `E` is the total number of ingredient mentions.
- **Space:** `O(V + E)` for the graph, the indegree map and the queue.

## Edge cases

- No supplies: nothing can be cooked, the answer is empty.
- A recipe needing only supplies: cooked immediately.
- A chain `bread -> sandwich -> burger`: order of the answer follows availability.
- Two recipes that need each other: neither is returned.
- A recipe used by several others: it is enqueued once, when its count first reaches zero, and unlocks each dependent separately.
- Unused supplies are harmless.
