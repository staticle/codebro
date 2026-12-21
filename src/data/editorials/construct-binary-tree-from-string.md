The input is a serialization of a binary tree: an integer for the root, then zero, one, or two parenthesized child subtrees, the left child always first. Numbers may be negative and multi-digit, and the string can be 30,000 characters long. The naive traps are assuming one-digit values and splitting on `'('` - nested children make the parentheses non-trivial, and a plain split cannot tell where the left subtree ends and the right one begins.

## Approach

Parse recursively, using a depth counter to find the balanced groups:

- If the substring is empty, return `null`.
- Find the first `'('`. If there is none, the whole substring is a leaf value; parse it as an integer and return it.
- Otherwise the prefix before `'('` is the root value.
- Scan from that `'('` keeping `cnt` (`+1` for `'('`, `-1` for `')'`). Each time `cnt` returns to zero, the text between the matching parentheses is one complete child subtree.
- Recurse on the first such group for the left child and on the second for the right child.

```text
dfs(s):
    if s is empty: return null
    p = index of '(' in s
    if p == -1: return node(int(s))

    root = node(int(s[0:p]))
    start = p
    cnt = 0
    for i from p to len(s) - 1:
        if s[i] == '(': cnt += 1
        else if s[i] == ')': cnt -= 1
        if cnt == 0:
            child = dfs(s[start + 1 : i])
            if start == p: root.left = child
            else: root.right = child
            start = i + 1
    return root
```

The depth counter is the key: inner parentheses push `cnt` above one, so `cnt == 0` happens only at the closing parenthesis of a whole child, never inside it. The first balanced group is therefore exactly the left child's text and the second is the right child's, which matches "left child first".

By induction on the grammar: the prefix before the first `'('` is the root, the balanced groups encode its children with the same structure, and the recursive calls reconstruct them correctly. A leaf has no group and is parsed directly. Assigning groups in order to left then right preserves the serialization's order, so the reconstructed tree has the same shape and values.

## Complexity

- **Time:** `O(n^2)` worst case - a degenerate chain rescans nearly the whole remaining string at each level; a balanced tree is `O(n log n)`.
- **Space:** `O(h)` recursion depth for height `h`, plus the substring copies held along the current path; `O(n^2)` worst case for a chain, `O(n)` for a balanced tree.

## Edge cases

- Empty string: returns `null`.
- A single number such as `"4"` or `"-4"`: a leaf, including the negative sign.
- Only a left child: `"1(2)"`.
- Both children: `"1(2)(3)"`.
- Multi-digit values: `"123(45)"` parses whole numbers, not digits.
- Negative values: `"-4(2)(6)"`.
- Deeply nested input: recursion depth equals tree height, up to `O(n)` for a chain.
