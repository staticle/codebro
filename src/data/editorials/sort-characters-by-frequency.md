We must regroup `s` so that all copies of a character are adjacent and the groups appear in non-increasing frequency order; ties may be ordered arbitrarily. The naive trap is to sort characters with a comparator that recounts occurrences on every comparison, or to rebuild the answer by repeated string concatenation, which can degrade to `O(n^2)` at the `5 * 10^5` limit. The constraint that matters is the tiny alphabet - at most 62 letters and digits - so counting and sorting distinct characters is cheap, while producing the output is linear in `n`.

## Approach

- Count occurrences of every character in a frequency map (the Python reference uses `Counter`, the TypeScript one a `Map`).
- Extract the distinct characters and sort them by descending count.
- For each character in that order, append it repeated `count` times, then join the pieces.

Keeping characters in blocks is the whole requirement: the examples explicitly reject `"cacaca"`, even though it has the right multiset, because the copies of `c` are interleaved with `a`.

```text
cnt = frequency map of s
order = distinct characters sorted by cnt descending
ans = ""
for c in order:
    ans += c repeated cnt[c] times
return ans
```

The output has exactly the same multiset as the input, because each character is emitted precisely its count times. Copies of one character are contiguous by construction, and the blocks are ordered by non-increasing frequency: for any two distinct characters, the more frequent one appears earlier, while equal frequencies may appear in either order, which the problem accepts. That is exactly "sorted in decreasing order based on frequency".

## Complexity

- **Time:** `O(n + k log k)` where `k` is the number of distinct characters. Since `k <= 62`, this is effectively `O(n)`.
- **Space:** `O(n)` for the output (`O(k)` for the counts, plus the joined buffer).

## Edge cases

- A single character returns itself.
- All characters distinct: any permutation is valid, since every count is 1.
- All characters identical: the string is returned unchanged in content.
- Ties: `"tree"` may return `"eert"` or `"eetr"`.
- Case matters: `"Aabb"` returns `"bbAa"` or `"bbaA"`, never `"Aabb"`.
- Digits participate like letters.
- At maximum length, build the result in a list/buffer and join; avoid quadratic concatenation.
