Same task as the I version - cover `target` with the fewest prefixes of words - but `target` now reaches 5e4 characters, so walking the trie from every position is no longer acceptable. The trap is carrying over the `O(n * L)` DP: it is quadratic in the target length. Two separate ideas make it fast: only the longest match at each position matters, and the answer given those reaches is a greedy jump game.

## The key observation

Let `L(i)` be the longest prefix of `target[i..]` that is a prefix of some word. Matching is monotone in length - if length l matches, every shorter length is a prefix of the same word - so `L(i)` is a binary search whose predicate is "hash of `target[i..i+l)` appears among length-l word prefixes". Once all `L(i)` are known, covering the target with fewest pieces is exactly Jump Game II: `R_0 = 0`, `R_{k+1} = max { i + L(i) : i <= R_k }`, and the answer is the first k with `R_k = n`.

## Approach

- Roll a polynomial hash over `target`; for each word insert the hash of every prefix into `s[length]`.
- For each i, binary search the largest `l <= min(n - i, maxWordLen)` with `hash(i, i + l)` in `s[l]`.
- Sweep with the jump-game greedy: `mx` is the farthest end reachable from any position seen, `last` the end of the current layer.
- At `i == last`: if `mx == i` return -1, otherwise commit `last = mx` and count one piece.

```text
for w in words:
    h = 0
    for l = 1..len(w):
        h = hash of w[0..l)
        s[l].add(h)

L(i) = largest l in [0, min(n - i, maxLen)] with query(i, i + l) in s[l]

ans = 0; last = 0; mx = 0
for i in 0..n-1:
    mx = max(mx, i + L(i))
    if i == last:
        if i == mx: return -1
        last = mx
        ans += 1
return ans
```

Monotonicity of matching justifies the binary search, and hash-set membership tests exactly "some word has this prefix" (barring collisions). For the greedy, `R_k` denotes the farthest index reachable with at most k pieces: it starts at 0, and any position `i <= R_k` can be the start of piece `k+1`, reaching `i + L(i)`, so the recurrence is exact. The sweep keeps `mx = R_{k+1}` while `last = R_k` and increments the count exactly when the layer is exhausted, so it computes the minimal k; if a layer does not grow, no piece can cover the next character and -1 is correct.

## Complexity

- **Time:** `O(S + n log m)` - hashing the words and target once, then a binary search per position (`m` is the maximum word length, `S` the total word length).
- **Space:** `O(n + S)` for the hash sets, powers and per-position matches.

## Edge cases

- `L(i) = 0` everywhere before a boundary: the layer stalls and the answer is -1.
- Words longer than the target: the binary search caps at `n - i`.
- One word covering the whole target: 1.
- Zero-length matches inside an already-covered span are harmless; the greedy only needs the maximum reach.
- The boundary check happens after updating `mx`, so a piece starting at `last` itself is included.
- Single-modulus hashing is probabilistic - collisions are astronomically unlikely but not impossible.
