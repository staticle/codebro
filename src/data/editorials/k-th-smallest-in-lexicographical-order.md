We need the `k`-th integer in lexicographic order among `1..n`, with `n` up to `10^9`. The naive trap is to materialize all `n` numbers, convert them to strings and sort - correct but `O(n log n)` time and `O(n)` memory, which is far too much at the limit. The useful structure is that lexicographic order of decimal representations is exactly preorder traversal of a 10-ary trie: the root's children are digits `1..9`, and each node's children append a digit. If we can count how many numbers live in a prefix's subtree, we can walk that trie directly, skipping whole subtrees.

## The key observation

All numbers with prefix `curr` at some deeper level form a contiguous range. At level `t` (after appending `t` digits), they span `[curr * 10^t, (curr + 1) * 10^t - 1]`. Intersecting with `[1, n]` gives either the whole block or a truncation at `n`. So the subtree size is a sum of at most `O(log n)` level sizes, computed without visiting any of the numbers.

## Approach

Start at `curr = 1` and make `k` zero-indexed by subtracting one, since `1` is the first number. Then repeat while `k > 0`:

- Compute `cnt = count(curr)`, the number of values in `[1, n]` having `curr` as a prefix, including `curr` itself.
- If `k >= cnt`, the target is not in this subtree: subtract `cnt` and move to the next sibling, `curr += 1`.
- Otherwise the target is inside: subtract one to account for `curr` itself, then descend to its first child, `curr *= 10`.

`count` walks levels with two pointers, `curr` and `next = curr + 1`, multiplying both by ten each round. At every level the block size is `next - curr`, clipped to `n - curr + 1`.

```text
count(curr):
    total = 0
    next = curr + 1
    while curr <= n:
        total += min(n - curr + 1, next - curr)
        curr *= 10
        next *= 10
    return total

curr = 1
k -= 1
while k > 0:
    cnt = count(curr)
    if k >= cnt:
        k -= cnt
        curr += 1
    else:
        k -= 1
        curr *= 10
return curr
```

Invariant: `curr` is a prefix of the answer and `k` is the zero-indexed rank of the answer among all numbers in `[1, n]` carrying that prefix. Preorder visits `curr` first, then its subtree, then its siblings, so a subtree of size `cnt` can be skipped exactly when `k >= cnt`; otherwise the answer is `curr` (when `k` becomes `0`) or inside its children. Each step strictly decreases `k`, so the walk terminates with `k = 0` at the answer.

## Complexity

- **Time:** `O(log^2 n)` - the trie walk takes `O(log n)` descent/sibling steps (at most a constant number per digit level), and each `count` visits `O(log n)` levels.
- **Space:** `O(1)` - only a few counters.

## Edge cases

- `n = 1, k = 1`: the loop never runs and returns `1`.
- `k = 1`: returns `1` for any `n`.
- Prefix blocks truncated by `n` (e.g. `n = 13`): `min(n - curr + 1, next - curr)` counts only existing numbers, giving `10` for `n = 13, k = 2`.
- `k = n`: still correct - the last number in lex order is reached by skipping subtrees.
- `curr * 10` and `next * 10` outgrow 32 bits during counting; use 64-bit arithmetic (the C++ reference uses `long long`).
