Given two binary trees `A` and `B`, decide whether `B` is a substructure of `A`: some part of `A` has exactly the same structure and node values as `B`. By convention an empty tree is not a substructure of anything, and the trees can hold up to 10000 nodes. The naive traps are checking only the root of `A`, and conflating "substructure" with "subtree": `B` must match a piece of `A`, but that piece does not have to extend all the way down to `A`'s leaves.

## Approach

Two recursions with different jobs. `match(a, b)` asks whether the tree rooted at `a` matches the whole pattern `b`. `isSubStructure(A, B)` asks whether the pattern occurs somewhere in `A`: it tries the current root with `match`, then recurses into the left and right children.

```text
match(a, b):
    if b == null: return true          # pattern exhausted
    if a == null or a.val != b.val: return false
    return match(a.left, b.left) and match(a.right, b.right)

isSubStructure(A, B):
    if A == null or B == null: return false
    if match(A, B): return true
    return isSubStructure(A.left, B) or isSubStructure(A.right, B)
```

## Correctness

`match` is correct by induction on the height of `b`: an empty pattern matches anything; otherwise the values must agree and both child pairs must match. Note that `match` stops when `b` is exhausted and ignores extra children of `a` - that is exactly what "substructure" means, as opposed to subtree equality. `isSubStructure` is correct by induction on the height of `A`: if the pattern is non-empty and `A` is non-empty, an occurrence is either rooted at `A` (found by `match`) or inside one of the children (found recursively). The two null guards encode the convention that an empty `B` is never a substructure, which is why the empty-pattern success is confined to `match`.

## Complexity

- **Time:** `O(|A| * |B|)` in the worst case - every node of `A` may trigger a full match that descends deep before failing.
- **Space:** `O(depth(A) + depth(B))` for the two recursion stacks.

## Edge cases

- `B` empty: returns false, by the stated convention.
- `A` empty: returns false.
- `B` is a single node: true exactly when its value appears somewhere in `A`.
- Same root value but different child layout: `match` fails on the children and the search continues elsewhere in `A`.
- `B` deeper than the matching part of `A`: `match` reaches `a == null` with `b` non-empty and returns false.
- Duplicate values in `A`: the search tries every candidate root, so a later occurrence is still found.
