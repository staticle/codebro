We build segments greedily: start a segment at the current index, extend it character by character until the segment is a string never seen before, emit it, and restart. With `s` up to `10^5`, the trap is trying to verify uniqueness by hashing or comparing every candidate substring at every position, which is quadratic. The reference avoids all of that with one amortized trick: the only strings that can ever repeat are prefixes of the segment currently being built.

## The key observation

A segment is emitted only after it becomes unseen, and while it grows every intermediate prefix was checked against the seen set. So a candidate repeats only if one of its own proper prefixes was already emitted. That means we never need to look ahead: appending one character at a time and testing the running buffer against a set of emitted segments is complete.

## Approach

Keep a set `vis` of emitted segments and a buffer `t`. For each character, append it to `t`; if `t` is not in `vis`, add it to `vis`, push it onto the answer, and reset `t`. Characters that do not complete a new unique segment stay in the buffer, and per the examples a leftover buffer at the end of `s` is simply dropped — `"aaaa"` yields `["a", "aa"]`.

```text
vis = {}
ans = []
t = ""
for c in s:
    t += c
    if t not in vis:
        vis.add(t)
        ans.append(t)
        t = ""
return ans
```

Correctness: `vis` always equals the set of emitted segments, and segments are emitted in order at the exact index where the running prefix first becomes unique, which is the procedure's stopping rule. Distinctness is preserved by construction because a segment enters `vis` only when unseen. The work bound follows from the same prefix property: an emitted segment of length `L` has all `L - 1` proper prefixes also emitted, and emitted segments are disjoint substrings totaling at most `n` characters, so the sum of `L^2` over segments is `O(n)`; string work per character is proportional to the current buffer length, so the total is linear up to string-operation constants.

## Complexity

- **Time:** `O(n)` string work overall; at most `O(sqrt(n))` segments.
- **Space:** `O(n)` for the seen set and the answer.

## Edge cases

- All characters distinct: every single character is immediately unique, so segments are single characters.
- Runs like `"aaaa"`: segments grow `"a"`, `"aa"`, and the final leftover `"a"` is dropped, matching the example output `["a", "aa"]`.
- `"abbccccd"` produces `["a", "b", "bc", "c", "cc", "d"]`, where `"bc"` absorbs the second `b` because `"b"` was already seen.
- A segment's length is bounded by `O(sqrt(n))` because all shorter prefixes had to be emitted first.
- `n = 1`: the single character is unique, one segment.
- Only lowercase letters appear, so no encoding concerns in the set.