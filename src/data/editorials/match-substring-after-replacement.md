Can `sub` be turned into a substring of `s` by replacing characters of `sub` according to `mappings`, where each character may be replaced at most once? Both strings have length up to 5000 and there are up to 1000 mappings. The naive trap is to enumerate replacement combinations with backtracking - exponential in `sub` - or to apply mappings to `s` instead of `sub`; the direction matters, since replacements only happen on `sub`'s side.

## The key observation

For a fixed alignment of `sub` against `s`, each position is independent: `sub[j]` matches `s[i+j]` if they are already equal, or if there is a mapping from `sub[j]` to `s[i+j]`. Because each character can be replaced at most once, only direct mappings count - no transitive closure `a -> b -> c`. So precompute, for every character, the set of characters it can become in one step, and the problem reduces to checking up to `m - n + 1` alignments of length `n`.

## Approach

- Build a map from each `old` character to the set of its `new` characters.
- Slide a window of `sub`'s length over `s`; for each start, compare position by position.
- A position matches when `s[i+j] == sub[j]` or `s[i+j]` is in the set for `sub[j]`.
- Return `true` on the first alignment that matches everywhere, `false` if none does.

```text
allowed = {old: set() for each old}
for old, new in mappings:
    allowed[old].add(new)

for i = 0 to len(s) - len(sub):
    ok = true
    for j = 0 to len(sub) - 1:
        a = s[i + j]
        b = sub[j]
        if a != b and a not in allowed[b]:
            ok = false
            break
    if ok:
        return true
return false
```

An alignment is feasible exactly when every position is feasible, since replacements at distinct positions of `sub` do not interfere and each is used at most once. The comparison `a != b and a not in allowed[b]` is precisely "`b` cannot be turned into `a`": equal characters need no replacement, and a mapping is usable only in the direction `old -> new`. Therefore the loop returns `true` iff some alignment of `sub` can be made equal to `s`, which is exactly the definition of `sub` becoming a substring.

## Complexity

- **Time:** `O(m n)` worst case - `O((len(s) - len(sub) + 1) * len(sub))`, at most about `2.5 * 10^7` character comparisons for the given bounds.
- **Space:** `O(r)` for the mapping sets, where `r` is the number of mappings.

## Edge cases

- `sub == s`: the first alignment matches with no replacements.
- Empty `mappings`: only exact substring matches count.
- Chained mappings `a -> b`, `b -> c`: `a` can match `b` but not `c`, because each character is replaced at most once.
- Several mappings for the same `old`: the set holds all alternatives.
- Mappings whose `old` character never appears in `sub` are simply never consulted.
- Case and digits are significant: `'e'` and `'E'` or `'3'` and `'e'` only match through an explicit mapping.
