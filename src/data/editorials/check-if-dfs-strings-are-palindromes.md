For every node we need the palindrome test on the post-order string of its subtree: children first (in increasing node number), then the node's own character. Building each subtree's string separately is `O(n^2)` on a chain, and `n` is `10^5`. The saving observation: all these strings are slices of one global post-order string, so palindromes become interval queries.

## Approach

Build children lists by scanning `i = 1..n-1`, which keeps each list sorted. Run one DFS from node 0: before visiting children remember `l = len(dfsStr) + 1`, recurse, append `s[x]`, and store `pos[x] = (l, r)` with `r = len(dfsStr)`. The subtree of `x` occupies exactly `dfsStr[l..r]` - the children's blocks are contiguous and come first, then `x`.

Then hash `dfsStr` and its reverse with a polynomial rolling hash (base 13331, modulus 998244353), and answer each node in `O(1)`: a string of length `k` is a palindrome iff its first `k/2` characters equal the reverse of its last `k/2`. The reverse of `dfsStr[r-k/2+1..r]` sits at `n-r+1 .. n-r+k/2` in the reversed string, so two prefix-hash queries decide it.

```text
for i in 1..n-1: g[parent[i]].append(i)
dfs(x):
    l = len(dfsStr) + 1
    for y in g[x]: dfs(y)
    dfsStr.append(s[x])
    pos[x] = (l, len(dfsStr))
dfs(0)
h1 = Hash(dfsStr); h2 = Hash(reversed(dfsStr))
for x in 0..n-1:
    (l, r) = pos[x]; k = r - l + 1
    answer[x] = query(h1, l, l + k/2 - 1) == query(h2, n - r + 1, n - r + k/2 - 1)
```

The position invariant is proved by induction: a node's children are visited in order, each producing exactly its own contiguous block, and `s[x]` is appended afterwards, so `pos[x]` spans the whole subtree string. The palindrome criterion is exact - comparing one half against the reversed other half ignores the middle character for odd lengths - and the hash queries address exactly those two halves. A single modulus makes the test probabilistic; a second hash removes that risk.

## Complexity

- **Time:** `O(n)` - one DFS and `n` constant-time hash queries.
- **Space:** `O(n)` - children lists, the post-order string, prefix hashes and positions.

## Edge cases

- A single node: length 1 is always a palindrome.
- Odd-length strings: the middle character is ignored.
- Child order matters - increasing node number, which the ascending scan guarantees.
- A chain gives nested intervals; every range is still a slice of the same string.
- Recursion depth can reach `10^5`; use an iterative DFS if the stack is limited.
- Hash collisions are the only source of a wrong answer; double hashing removes them.
