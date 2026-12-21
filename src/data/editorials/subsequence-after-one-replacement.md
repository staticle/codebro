Decide whether `s` can become a subsequence of `t` after replacing at most one character of `s` with any lowercase letter. Both strings reach `10^5`. Testing all `26 * |s|` replacement candidates with an `O(|t|)` subsequence check each is `O(26 * |s| * |t|)` - far too slow - and a full DP over `(i, j, replacements used)` needs `O(|s| * |t|)` memory.

## The key observation

Greedily match `s` against `t` with two cursors advanced in lockstep over `t`: `i0` tracks how much of `s` has matched with no replacement used, and `i1` tracks progress in a world where one character of `s` has been replaced. Because the replacement letter is ours to choose, the replaced character can always be matched against whatever `t` character is current - it costs nothing. The clamp `i1 = max(i1, i0 + 1)` keeps the replaced-world cursor exactly one character ahead of the clean cursor, which is precisely the replaced character; real matches then advance `i1` further.

## Approach

- Keep `i0 = i1 = j = 0` and scan `t` once.
- At each `t[j]`: if `s[i1] == t[j]`, advance `i1` (a real match in the replaced world).
- Apply the clamp `i1 = max(i1, i0 + 1)`.
- If `s[i0] == t[j]`, advance `i0` (the clean greedy match).

```text
i0 = i1 = j = 0
while i1 < len(s) and j < len(t):
    if s[i1] == t[j]:
        i1 += 1
    i1 = max(i1, i0 + 1)
    if s[i0] == t[j]:
        i0 += 1
    j += 1
return i1 == len(s)
```

The invariant `i0 <= i1` holds throughout: the clamp guarantees `i1 >= i0 + 1`, and `i0` advances by at most one per step. Because `i0 <= i1`, the clamp raises `i1` by at most one per fire, and it fires only when `i1 <= i0` - each fire consumes exactly one character of `s` as the replacement, whose letter can be chosen as `t[j]` at the firing moment, after every character the clean cursor matched before it. So `i1 == m` at the end means the replaced world consumed all of `s`: a clean-matched prefix, one replaced character matched against a later `t` character, and a greedily matched suffix in order - exactly the condition for `s` with at most one replacement to be a subsequence of `t`. Conversely, any valid replacement is reproduced: the clean cursor greedily matches the unreplaced prefix, the clamp fires when the clean cursor reaches the replaced position, and the remaining matches proceed in order.

## Complexity

- **Time:** `O(|s| + |t|)`, one pass over `t`.
- **Space:** `O(1)`.

## Edge cases

- `s` already a subsequence of `t`: no replacement needed; `i1` reaches `m` through matches.
- `|s| > |t|`: false - `i1` grows by at most one per `t` character, so it can never reach `m`.
- Replacement at the first or last character of `s`.
- `s` of length 1: always true, since the single character can be replaced by any `t` character (`t` is non-empty).
