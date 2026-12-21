Return the numbers `1..n` ordered as strings would be in a dictionary, without converting anything to strings, in `O(n)` time and `O(1)` extra space. The naive approach - map to strings, sort - is `O(n log n)` time and `O(n)` auxiliary memory, and the problem asks for better on both axes. The trap is thinking the order is "all numbers starting with 1, then 2, ..." in a flat way; it is really a depth-first preorder over digits.

## The key observation

Lay the numbers out in a 10-ary trie: node `v` has children `10v, 10v+1, ..., 10v+9`. Lexicographic order of decimal strings is exactly preorder traversal of this trie: visit a node before its descendants, and children in digit order. Only nodes `<= n` exist. Preorder can be walked iteratively with just the current value - no stack, no strings.

## Approach

Start at `v = 1` and repeat `n` times:

- Emit `v`.
- If `v * 10 <= n`, descend to the first child: `v *= 10`.
- Otherwise there is no child to visit, so climb and advance: while `v % 10 == 9` or `v + 1 > n`, set `v //= 10`; then `v += 1`.

```text
ans = []
v = 1
for _ in 1..n:
    ans.append(v)
    if v * 10 <= n:
        v *= 10
    else:
        while v % 10 == 9 or v + 1 > n:
            v //= 10
        v += 1
return ans
```

The loop emits exactly the preorder sequence of the trie of values `1..n`. Descending enters the first child; when a node has no child (`v*10 > n`) the traversal finishes its subtree and moves to the next sibling. `v % 10 == 9` means no sibling exists, so it must climb further; `v + 1 > n` prunes siblings beyond the range (from 13 with `n = 13`, climb to 1 and go to 2). Because preorder of a lexicographic trie is lexicographic order, and all `n` values are emitted exactly once, the output is correct. The cost is amortized `O(n)`: each edge is descended at most once and climbed at most once, so total climbs are bounded by total descents.

## Complexity

- **Time:** `O(n)` amortized - `n` emissions plus at most `n` total climbs and descents.
- **Space:** `O(1)` extra beyond the output array.

## Edge cases

- `n = 1`: emits `[1]`, then the loop ends.
- `n = 9`: `[1..9]`, no descent ever succeeds.
- `n = 10`: `[1, 10, 2, ..., 9]` - the first subtree has a single child.
- `n = 13`: `[1, 10, 11, 12, 13, 2, ..., 9]`, matching example 1.
- A value ending in 9 is followed by the next sibling at a higher level: after 19 comes 2.
- `n = 5 * 10^4`: the trie is deep near powers of ten, but the climb logic still terminates.
