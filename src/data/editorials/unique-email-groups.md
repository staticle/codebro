Group email addresses whose normalized local and domain parts are identical: drop dots, cut everything after the first `+`, lowercase both parts. Up to 1000 emails of length 100 makes this a pure hashing exercise; the trap is normalizing in the wrong order - for instance stripping `+`-suffixes before lowercasing dots, or removing dots from the domain, which the rules forbid.

## Approach

Normalize each address in one pass and collect results in a set; the answer is the set's size. Split at the single `@`, truncate the local part at its first `+`, remove dots from the local part, lowercase everything, and rejoin. Dots inside the domain are preserved - they are significant there.

```text
uniqueEmailGroups(emails):
    st = empty set
    for email in emails:
        local, domain = split email at "@"
        local = part of local before first "+"
        local = local with all "." removed, lowercased
        domain = lowercased
        st.add(local + "@" + domain)
    return size of st
```

The invariant is that normalization is a function of the address alone and two addresses share a group exactly when their normalized strings are equal - the relation is an equivalence, and the set collects one representative per class. The rules apply locally to the local part only: the `+` cut happens before dot removal on the same substring, and dot removal never touches the domain, matching the C reference's single scan that stops at `+`, skips dots, and lowercases the rest. Because `'+'` can appear at most once meaningfully (everything after the first is discarded), "first `+`" and "any `+`" coincide after truncation.

## Complexity

- **Time:** `O(L)` where `L` is the total length of all emails - each character is examined a constant number of times.
- **Space:** `O(L)` for the set of normalized strings.

## Edge cases

- `"test.email+alex@leetcode.com"` and `"test.e.mail+bob.cathy@leetcode.com"`: both normalize to `testemail@leetcode.com` - one group.
- `"A@B.com"` and `"a@b.com"`: case alone merges them.
- `"a.b+c.d+e@DoMain.com"`: only the text before the first `+` counts, and domain dots survive.
- An address whose local part is empty after normalization, e.g. `"@x.com"` - excluded by constraints, but the code would still hash it consistently.
- All emails identical: the set collapses to one.
- Duplicated normalized entries from different raw spellings are counted once - that is the whole point of the set.