Regions form a containment hierarchy: each list `regions[i]` names one region followed by the regions it directly contains, and containment is transitive. Given two regions, we must return the smallest region containing both - the lowest common ancestor of the two in the containment tree. The guarantee that one region contains everything means the structure is a single tree rooted there. The naive trap is treating the data as a general graph and searching from both sides, or assuming the lists are ordered top-down: a list for `North America` can appear before the list that names Earth as its parent, so the parent map must be built from every list before any query walk.

## Approach

1. Build a `parent` map: for every list, the first entry is the direct container of each entry after it.
2. Walk upward from `region1`, adding every node reached to a set, until a node has no parent.
3. Walk upward from `region2`; stop as soon as the current node is in that set, and return it.

```text
parent = {}
for r in regions:
    for y in r[1:]:
        parent[y] = r[0]

seen = set()
x = region1
while x in parent:
    seen.add(x)
    x = parent[x]

x = region2
while x in parent and x not in seen:
    x = parent[x]
return x
```

The walk from `region1` builds exactly the set of its ancestors including itself. Walking up from `region2`, the first node found in that set is the deepest node that is an ancestor of both, hence the smallest common region. No earlier node on `region2`'s path can be in the set, since the set only holds `region1`-side ancestors and the walk visits them from deepest to shallowest. The parent chain is unique by the problem guarantee (a region has at most one direct container), so the path is well-defined and the loop terminates at the root. If `region1` is the root the set is empty, and `region2` simply walks to the root and returns it; if `region2` is the root the loop does not run and the root is returned.

## Complexity

- **Time:** $O(R)$ where $R$ is the total number of region names - each list entry is inserted once, and each walk visits each ancestor at most once.
- **Space:** $O(R)$ for the parent map and the ancestor set.

## Edge cases

- One region is an ancestor of the other: the ancestor is returned, because it is in the first walk's set and met first from `region2`.
- The two regions are siblings: their shared parent is returned.
- `region1` or `region2` is the root: the root is returned.
- Deep chains: the set walk still costs one pass per node.
- Lists given in arbitrary order: irrelevant, because the map is complete before any walk.
- A region named as a container in one list and as a child in another: exactly one parent entry exists for it.
