The input is a comma-separated preorder walk of a binary tree where `#` marks a null child, and the question is whether it is a valid serialization - without reconstructing the tree. A tempting naive check is counting: in a full binary tree, null markers outnumber real nodes by one. That condition is necessary but not sufficient, because order matters: `"1,#"` and `"#,1"` have plausible counts yet are invalid, and `"1,#,#,#"` has a surplus null.

## Approach

Reduce the sequence bottom-up. A finished leaf appears as `node,#,#`, which is equivalent to a single null subtree `#`. Keep a stack of tokens, push each token as it arrives, then repeatedly collapse the top three when they are a non-null node followed by two nulls, replacing them with one `#`. The guard that the third token is not `#` matters: a run of three nulls does not describe a node with two children, so collapsing it would accept invalid input.

This is exactly the local rewrite "a node whose two children are null becomes a null". A valid serialization is one that reduces to a single `#`.

```text
stk = []
for tok in preorder.split(","):
    stk.push(tok)
    while stk.size >= 3 and stk[-1] == "#" and stk[-2] == "#" and stk[-3] != "#":
        pop three tokens
        stk.push("#")
return stk.size == 1 and stk[0] == "#"
```

Each collapse preserves equivalence: the replaced triple is a complete subtree with a real root and two null children, and replacing it by `#` changes the surrounding sequence in no other way. If the final stack is a single `#`, every collapse can be replayed backwards, expanding each `#` into a root with two null children, producing an actual binary tree whose preorder traversal is the input. If more than one token remains, the string describes either a forest or a node with a missing child - for example `"1,#"` leaves `["1","#"]` - so it cannot be one tree. The induction on the number of collapses establishes both directions.

## Complexity

- **Time:** `O(n)` - each token is pushed once and popped at most once.
- **Space:** `O(n)` - the stack can hold a long chain of nodes before their null markers.

## Edge cases

- `"#"` alone is valid: it serializes the empty tree.
- `"1,#,#"` is valid: a single leaf.
- `"1,#"` is invalid: the right child is missing.
- `"9,#,#,1"` is invalid: extra content after the root.
- `"1,#,#,#"` is invalid: an extra null.
- `"1,#,2,#,#"` is valid: a right-leaning chain.
