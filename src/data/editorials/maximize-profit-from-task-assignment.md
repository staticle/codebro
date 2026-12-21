Each worker can complete at most one task, and only a task whose skill requirement equals the worker's skill. One additional worker can take any task at all. We must maximize total profit. With up to 10^5 workers and tasks, the naive trap is to sort workers and tasks by skill and match them with two pointers: tasks of the same skill carry different profits, so the match quality matters, and it is not obvious where the wildcard worker should be spent.

## The key observation

Workers of one skill compete only for tasks with that same skill, so within a skill we should always take the most profitable available task. Once every regular worker is placed, the extra worker can only add the best task that remains, whichever skill it belongs to.

## Approach

- Group tasks by skill into max-heaps of profit.
- For each worker, if their skill has a heap, pop its maximum and add it to the total; erase the bucket when it becomes empty.
- Afterwards, take the maximum top among the remaining heaps (0 if none) and add it - that single task goes to the extra worker.
- Return the total.

```text
heaps = map from skill to max-heap of profits
for (skill, profit) in tasks:
    heaps[skill].push(profit)

total = 0
for skill in workers:
    if skill in heaps:
        total += heaps[skill].pop()
        if heaps[skill] is empty: erase skill

best = 0
for heap in heaps.values():
    best = max(best, heap.top())
return total + best
```

Within one skill, an exchange argument shows any assignment can be improved by giving the worker the highest-profit task: swapping two tasks of the same skill never violates a requirement. So the worker loop is optimal for the regular workers, and the heaps afterwards hold exactly the untaken tasks. Any solution assigns the extra worker one of those tasks or nothing, so adding the global maximum is optimal. It is also safe: if the extra worker takes a task that a worker of that skill could have taken, swapping the two assignments leaves the total unchanged, so the greedy total is achievable and maximal.

## Complexity

- **Time:** `O((W + T) log T)` - every task is pushed once, every worker pops at most once, and the final scan visits the distinct skills.
- **Space:** `O(T)` for the heaps.

## Edge cases

- No tasks left for the extra worker: adds 0.
- A skill with tasks but no workers: only the extra worker can claim one.
- More workers than tasks of a skill: the later pops simply find an empty bucket.
- Duplicate skills and profits: the heaps keep every copy.
- One worker and one task: the worker takes it if skills match, otherwise the extra worker does.
