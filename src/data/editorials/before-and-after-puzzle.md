Given a list of phrases, form every "before and after" puzzle: take two different phrases where the last word of the first equals the first word of the second, and overlap that shared word - `"writing code"` + `"code rocks"` becomes `"writing code rocks"`. Return the distinct results sorted lexicographically. Both orders of a matching pair must be considered, and duplicate input phrases are common, so the two traps are forgetting `i != j` and emitting duplicates.

## The key observation

Only the first and last word of each phrase matter for matching. Precompute them once, then the inner test is a single string equality. The merged string is simply the first phrase concatenated with the second phrase minus its leading first word - the shared word is already present at the end of the first phrase.

## Approach

The reference solution (Python) is a direct double loop:

- For each phrase, split on spaces and store `(first_word, last_word)`.
- For every ordered pair `(i, j)` with `i != j`, if `last[i] == first[j]`, append `phrases[i] + phrases[j][len(first[j]):]`.
- Return `sorted(set(results))`.

```text
ps = [(p.split()[0], p.split()[-1]) for p in phrases]
ans = []
for i in 0..n-1:
    for j in 0..n-1:
        if i != j and ps[i].last == ps[j].first:
            ans.append(phrases[i] + phrases[j][len(ps[j].first):])
return sorted(set(ans))
```

The slice works because phrases have no leading, trailing or consecutive spaces: `"code rocks"[4:]` is `" rocks"`, so the join keeps exactly one space between the shared word and the rest. The Java version collects into a `HashSet`, copies to a list and sorts.

Every valid puzzle arises from some ordered pair of phrases whose boundary words match, and the double loop examines every ordered pair, so nothing is missed. For a matching pair, the concatenation places the first phrase's last word immediately before the second phrase's remainder, which is exactly the overlap rule. The set removes duplicates caused by repeated input phrases or different pairs producing the same string, and the final sort produces the required lexicographic order. Excluding `i == j` respects the requirement that two *different* entries are merged - even a single-word phrase whose first and last words are equal cannot merge with itself.

## Complexity

- **Time:** `O(n^2 * L + m log m * L)` - all ordered pairs, each merge costing up to `L` characters, then sorting `m` distinct results of length `O(L)`.
- **Space:** `O(m * L)` for the set of distinct merged strings.

## Edge cases

- Single-word phrases - first equals last, so `"a"` and `"a"` merge to `"a"`.
- A phrase matching itself in value but at a different index - allowed, since only the index must differ.
- Duplicate phrases in the input - the set collapses identical merges.
- No matching boundary words - the answer is empty.
- A shared word that appears in the middle of a phrase - ignored; only the first and last words are boundaries.
