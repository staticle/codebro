Every string in `strs` is an anagram of the others, and two strings are similar if they are identical or become identical after swapping two letters at distinct positions. The task is to count groups, where a group is a set of strings connected through chains of similarity - not a set of pairwise-similar strings. The trap is to assume similarity is transitive and greedily append each word to the first group containing a similar word: `tars` and `arts` are not directly similar, yet both belong to the group containing `rats`. Connectivity must be handled explicitly.

## The key observation

For equal-length anagrams, similarity is exactly "at most two positions differ". Identical strings differ in zero positions, and one swap changes exactly the two swapped positions. Conversely, two anagrams with two mismatches must mismatch each other's characters at those positions, so they are one swap apart; a single mismatch is impossible when the multisets are equal. Groups are connected components of the graph whose edges are similar pairs, which is a union-find problem.

## Approach

- Let `n` be the number of words and `m` their length. Start with `cnt = n` and a disjoint-set structure over the words.
- For each pair `i > j`, count the positions `k` where `strs[i][k] != strs[j][k]`.
- If the count is at most two and the union of `i` and `j` succeeds (they were in different sets), decrement `cnt`.
- Return `cnt`, the number of remaining components.

```text
cnt = n
uf = UnionFind(n)
for i in range(n):
    for j in range(i):
        diff = 0
        for k in range(m):
            if strs[i][k] != strs[j][k]:
                diff += 1
        if diff <= 2 and uf.union(i, j):
            cnt -= 1
return cnt
```

The pair test accepts exactly the similar pairs by the observation above, so the union-find joins precisely the edges of the similarity graph. Its components are the connected groups the statement asks for, including chains such as `tars - rats - arts`. `cnt` begins at one per word and decreases exactly once per successful union, so it always equals the current number of components.

## Complexity

- **Time:** `O(n^2 m)` for the comparisons, plus near-constant union-find work - at most `300^2 * 300 = 27` million character comparisons.
- **Space:** `O(n)` for the parent and size arrays (the strings are input).

## Edge cases

- One word: one group.
- All words identical: one group, every pair after the first unions nothing.
- Two words differing by exactly one swap: one group.
- Words with three or more mismatches are never directly similar.
- Duplicates are similar to everything identical to them.
- The anagram guarantee is essential: without it, two mismatches would not imply a swap.
