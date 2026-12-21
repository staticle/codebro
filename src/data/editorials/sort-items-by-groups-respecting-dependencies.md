`n` items each belong to a group (or to none, encoded as `-1`), and each item may list items that must come before it. Return an ordering where every group's items are contiguous and every precedence constraint holds, or an empty list if no such ordering exists. The naive trap is to topologically sort items only - that ignores grouping - or groups only - that ignores precedence inside a group. Both levels must be solved together.

## The key observation

The constraints split into two independent layers: within a group (item order) and across groups (group order). A valid answer is a topological order of groups, with each group's items topologically ordered inside it. Ungrouped items are awkward only because they have no group id; giving each one its own fresh singleton group makes the two layers uniform.

## Approach

First renumber: every item with `group[i] == -1` gets a new group id starting at `m`. Build two graphs:

- Item graph: for `i` and each `j` in `beforeItems[i]` with `group[i] == group[j]`, add `j -> i` and raise `i`'s indegree.
- Group graph: for a `j` in a different group, add `group[j] -> group[i]` and raise the group indegree.

Topologically sort the groups with Kahn's algorithm. If fewer groups come out than went in, cross-group constraints form a cycle: return `[]`. Then walk the group order, topologically sort each group's items, and append them. If some group's items cannot all be ordered, there is a cycle inside a group: return `[]`.

```text
assign new groups to -1 items
for i in 0 .. n-1:
    for j in beforeItems[i]:
        if group[i] == group[j]:
            itemGraph[j].add(i); itemDeg[i] += 1
        else:
            groupGraph[group[j]].add(group[i]); groupDeg[group[i]] += 1
groupOrder = kahn(groupGraph, groupDeg, all groups)
if len(groupOrder) != number of groups: return []
ans = []
for g in groupOrder:
    order = kahn(itemGraph, itemDeg, items of g)
    if len(order) != len(items of g): return []
    ans.extend(order)
return ans
```

Any valid ordering induces a group order respecting cross-group edges and, inside each group, an item order respecting same-group edges, so a solution exists only if both graphs are acyclic. Conversely, if both topological orders exist, their concatenation is valid: same-group constraints hold inside each block, and cross-group ones hold because the group order is topological. Kahn returns a complete order exactly for acyclic subgraphs, so the two length checks return `[]` precisely when no solution exists.

## Complexity

- **Time:** `O(n + m + E)` where `E` is the total size of `beforeItems` - each vertex and edge is visited once.
- **Space:** `O(n + m + E)` for the two graphs, indegree arrays and queues.

## Edge cases

- All items ungrouped: every item is its own group, reducing to a plain topological sort.
- Groups with no items: they appear in the group order and contribute nothing.
- A cycle inside one group only.
- A cycle across groups only (the second example).
- Conflicting constraints between the same pair of groups in both directions.
- `m = n`: every item can have its own group.
