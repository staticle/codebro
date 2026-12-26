# Binary search tree

A **binary search tree** (BST) keeps keys in sorted order structurally: every
node's left subtree holds smaller keys and its right subtree holds larger ones.
Searches, inserts and deletes therefore follow a single root-to-leaf path.

## Controls

- **Values** — the keys. `Insert` reads them all in order and splices each one in;
  `Search` and `Delete` read the first one against the tree built so far.

## Operations

- **insert** — walk down comparing the key with each node until an empty slot
  appears, then attach the new node there.
- **search** — compare with the root, step left or right, repeat; a miss is an
  empty slot.
- **delete** — descend to the node like a search, then one of three structural
  cases: a leaf is simply detached; a node with one child has that child
  spliced into its place; a node with two children copies its in-order
  successor's key up and deletes the successor from the right subtree.
- **print** — an in-order walk, which lists the keys in sorted order; on a BST
  that is the same sequence a search would have to scan for.

```text
insert 50        50
insert 30        50
               /
              30
insert 70        50
               /  \
              30   70
```

## Complexity

| operation | cost |
| --- | --- |
| insert | O(log n) average |
| search | O(log n) average |
| delete | O(log n) average |
| print | O(n) |
| height | O(n) worst |

The average case assumes keys arrive in random order. Inserting already-sorted
data degenerates the tree into a chain of height n — which is exactly what
self-balancing trees (AVL, red-black) exist to prevent.

## Applications

Ordered maps and sets, index structures in databases, and the in-order
traversal that yields sorted key sequences.