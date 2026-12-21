For each index `i` we delete `words[i]` and must report the length of the longest common prefix among all adjacent pairs of the remaining array, or 0 if no pair shares a prefix. With `n` up to `10^5` and total length `10^5`, recomputing every adjacent LCP after each removal is `O(n^2)` character work. The escape is that a removal only disturbs a constant number of pairs.

## The key observation

Deleting index `i` splices its two neighbors together: the pairs `(i - 1, i)` and `(i, i + 1)` vanish and exactly one new pair `(i - 1, i + 1)` appears. Every other adjacent pair is untouched. So if the current LCP values live in a sorted multiset, each query is two removals, one insertion, a max read, and the same operations undone.

## Approach

Precompute `lcp(s, t)` by comparing characters up to the shorter length. Insert the LCP of every original adjacent pair into a sorted multiset maintained with `insort`. Then loop over removal indices: drop the LCP entries of the pairs `(i - 1, i)` and `(i, i + 1)` when those pairs exist, insert the LCP of `(i - 1, i + 1)` when both indices are in range, record the multiset's last element (0 when empty), then remove the spliced pair and re-insert the two original pairs to restore the state for the next iteration.

```text
lcp(s, t) = length of longest common prefix of s and t
values = sorted multiset of lcp(words[i], words[i + 1]) for all valid i
ans = [0] * n
for i in 0..n - 1:
    remove lcp(words[i - 1], words[i]) if 0 <= i - 1 < n
    remove lcp(words[i], words[i + 1]) if 0 <= i < n - 1
    if 0 <= i - 1 and i + 1 <= n - 1:
        add lcp(words[i - 1], words[i + 1])
    ans[i] = values[-1] if values else 0
    remove lcp(words[i - 1], words[i + 1]) if it was added
    add back lcp(words[i - 1], words[i]) and lcp(words[i], words[i + 1]) where valid
return ans
```

The invariant is that at the moment `ans[i]` is recorded, the multiset holds exactly the LCP values of all adjacent pairs of `words` with element `i` removed. The removals and the splice insertion convert the original pair set into that set in constant multiset operations, and the answer is its maximum, or 0 for an empty set, which matches the rule that no remaining pair yields 0. Restoration returns the structure to the pre-query state, so the invariant holds for every `i`.

## Complexity

- **Time:** `O(n log n)` multiset operations plus LCP comparisons; each word's length is charged to at most three deletions, so character comparisons total `O(sum of lengths)`.
- **Space:** `O(n)` for the multiset and answer.

## Edge cases

- `n = 1`: deleting the only word leaves no pairs, answer 0.
- `n = 2`: any deletion leaves one word and no pairs, answer 0.
- Identical neighbors like `("run", "run")`: LCP is the full string length.
- Duplicate LCP values: the multiset removes exactly one copy of the computed value.
- Boundary deletions: `i = 0` loses only pair `(0, 1)` and creates no splice; `i = n - 1` mirrors it.
- Empty multiset after removal maps to 0, never an index error.