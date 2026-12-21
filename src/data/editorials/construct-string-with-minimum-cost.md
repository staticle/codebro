Build `target` by concatenating words from a dictionary, paying the matching cost, and minimize the total. `target` has up to $5 \cdot 10^4$ characters, and the total dictionary length is also $5 \cdot 10^4$, so trying every word at every position costs $O(n \cdot \text{total}) \approx 2.5 \cdot 10^9$ character comparisons - the naive trap. The DP is obvious; the work is making each substring lookup constant time.

## The key observation

Let `f[i]` be the minimum cost to build `target[0..i)`. If the last word used has length `j`, it covers `target[i-j..i)`, so `f[i] = min(f[i-j] + cost(target[i-j..i)))`. Only the distinct word lengths matter, and there are at most about 315 of them, because the lengths of the words sum to at most $5 \cdot 10^4$ and distinct positive lengths sum to at least $1 + 2 + \dots + q$. A rolling hash of `target` plus a map from word hash to cheapest cost turns each substring into one `O(1)` lookup.

## Approach

- Precompute prefix hashes `h[i]` and powers `p[i]` of `target` with base 13331 modulo 998244353.
- Map each word's hash to its minimum cost: duplicates with different costs keep the cheapest.
- Collect the sorted distinct word lengths.
- For `i` from 1 to `n`, try every length `j <= i` from that set, compute the hash of `target[i-j..i)` as `h[i] - h[i-j] * p[j]`, and relax `f[i]` with `f[i-j] + d[hash]`.
- Return `f[n]`, or -1 if it is still infinite.

```text
h, p = rolling hashes of target
d = map from hash(word) to minimum cost
ss = sorted distinct lengths of words
f = [0, inf, inf, ...]
for i in 1 .. n:
    for j in ss:
        if j > i:
            break
        x = (h[i] - h[i-j] * p[j]) mod
        f[i] = min(f[i], f[i-j] + d[x])
return f[n] if f[n] < inf else -1
```

The invariant is that `f[i]` is the minimum cost of a concatenation equal to `target[0..i)`, and it is proved by induction on `i`: any optimal solution for the prefix has some last word of length `j`, its remainder is a solution for `target[0..i-j)` costing at least `f[i-j]`, and that word costs at least `d[hash]`, so `f[i]` is a lower bound of every solution; conversely every candidate `f[i-j] + d[x]` is realized by appending that word, so the minimum is attained. The empty prefix costs 0, which anchors the induction.

## Complexity

- **Time:** `O(n q + L)` where `q <= 315` is the number of distinct lengths and `L` the total dictionary length for hashing.
- **Space:** `O(n + L)` for the hash arrays and the cost map.

## Edge cases

- No word matches anywhere: `f[n]` stays infinite, return -1.
- Duplicate words with different costs: the cheapest is kept.
- Words longer than the remaining prefix: skipped by `j > i`.
- Single-character words: they make every target coverable.
- Costs sum to at most $5 \cdot 10^8$, but a 64-bit accumulator costs nothing.
- Hash collisions: two different substrings could share a key; a trie or Aho-Corasick automaton would make the lookup exact.
