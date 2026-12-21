Given a binary string, you may perform at most one swap between any two characters, then select the longest substring with an equal number of `'0'`s and `'1'`s. With `n` up to `10^5`, the naive trap is enumerating swaps and substrings: the swap is between any two positions, not just adjacent ones, and it need not lie inside the chosen substring.

## The key observation

Map `'1'` to `+1` and `'0'` to `-1` and take prefix sums; a substring is balanced exactly when its two endpoint prefix values are equal. Swapping a `'1'` and a `'0'` where exactly one of the two positions lies inside the substring shifts that substring's balance by exactly `+2` or `-2` and changes nothing else. So a substring whose balance is off by `+2` can be repaired by swapping one of its `'1'`s with a `'0'` lying outside it, and symmetrically for `-2`.

## Approach

Keep a map from prefix value to the ascending list of indices where it occurred, seeded with `{0: [-1]}` for the empty prefix. At index `i` with balance `pre`: the no-swap candidate is `i - first[pre]`. If `pre - 2` was seen at `p`, the candidate `i - p[0]` is valid when the window `(p[0], i]` holds fewer than `cnt0` zeros - meaning some `'0'` lies outside to swap in; if that check fails, the second occurrence `p[1]` always works. The `pre + 2` case mirrors with `cnt1`.

The `p[1]` fallback is always sound: between two indices with the same prefix value the balance returns to its starting value, so the gap between them has equal counts of `'0'` and `'1'` - at least one `'0'`, since a single character can never have balance 0. That `'0'` lies outside `(p[1], i]` and supplies the swap partner, while a balance of `+2` guarantees a `'1'` inside.

```text
cnt0 = number of '0' in s
pos = {0: [-1]}
ans = 0; pre = 0
for i, c in enumerate(s):
    pre += +1 if c == '1' else -1
    pos[pre].append(i)

    ans = max(ans, i - pos[pre][0])
    if pre - 2 in pos:
        p = pos[pre - 2]
        if (i - p[0] - 2) // 2 < cnt0:
            ans = max(ans, i - p[0])
        elif len(p) > 1:
            ans = max(ans, i - p[1])
    if pre + 2 in pos:
        p = pos[pre + 2]
        if (i - p[0] - 2) // 2 < cnt1:
            ans = max(ans, i - p[0])
        elif len(p) > 1:
            ans = max(ans, i - p[1])
return ans
```

Correctness: every candidate length corresponds to a realizable configuration. The no-swap term pairs two equal prefix values. The `+-2` terms pair a window whose balance a single outside swap flips to zero, with the check `(i - p - 2) // 2 < cnt0` (or `cnt1`) counting the zeros (or ones) strictly inside the window against the total; the earliest occurrence maximizes length. Any balanced substring obtainable after one swap has endpoint balance `0` (no swap) or `+-2` (one swap straddling the boundary), so it is captured at its right endpoint.

## Complexity

- **Time:** `O(n)` - one pass with hash-map operations per index.
- **Space:** `O(n)` for the prefix-position map.

## Edge cases

- `"111"`: no `'0'` exists, so the empty substring is the only balanced one and the answer is `0`.
- An already-balanced string: the no-swap term wins; the swap is optional.
- Swapping two equal characters changes nothing, so only `'0'`/`'1'` swaps matter.
- The swap partner may lie anywhere outside the substring, including far away.
- `n = 1`: the answer is `0`.
