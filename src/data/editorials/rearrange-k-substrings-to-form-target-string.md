`s` and `t` are anagrams of length up to `2 * 10^5`, and `k` divides that length. We must decide whether `s` can be split into `k` equal pieces and those pieces permuted into `t`. The piece length is forced: `m = n / k`. So the only freedom is the order of the pieces, and the trap is enumerating the `k!` orders - or trusting the anagram guarantee, which says nothing about where the block boundaries fall.

## The key observation

Cut both strings at the same offsets `0, m, 2m, ...`. If some permutation of `s`'s pieces spells `t`, then those piece boundaries are also boundaries of `t`, so `t`'s pieces are exactly the permuted pieces of `s`. The condition therefore collapses to a multiset comparison: the pieces of `s` and the pieces of `t` must have identical multiplicities.

## Approach

- Compute `m = n / k`.
- Walk both strings in steps of `m`.
- Add each piece of `s` to a counter and subtract each piece of `t`.
- Return `true` iff every counter entry is zero.

```text
m = n / k
cnt = empty counter
for i = 0, m, 2m, ... while i < n:
    cnt[s[i : i + m]] += 1
    cnt[t[i : i + m]] -= 1
return every value in cnt is 0
```

The counter invariant is that after processing the first `j` blocks, `cnt[piece]` is the number of occurrences of `piece` among `s`'s first `j` blocks minus its occurrences among `t`'s first `j` blocks. If a rearrangement exists, every `s` block appears in `t` exactly as often, so all counts end at zero. Conversely, if all counts are zero, pair each block of `t` with an equal block of `s`; ordering the `s` blocks according to that matching concatenates to `t`. Slicing at the same offsets is exactly the allowed split, because `m` divides `n` by the constraints.

## Complexity

- **Time:** `O(n)` expected - each of the `n` characters is sliced and hashed once.
- **Space:** `O(n)` worst case for the counter keys; there are at most `2k` distinct pieces whose total length is `n`.

## Edge cases

- `k = 1`: a single piece, so the answer is `s == t`, which the counter enforces even though `s` and `t` are anagrams.
- `k = n`: pieces are single characters, so the anagram guarantee makes it always true.
- Repeated identical pieces: multiplicities must match, not merely presence.
- A piece can be the empty string only if `k > n`, which the constraints exclude.
