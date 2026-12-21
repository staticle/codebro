Count pairs `i < j` where `hours[i] + hours[j]` is a multiple of 24. The array has at most 100 entries, so the double loop passes - but the reference already uses the residue idea the hard version needs, and it is worth understanding: only each value modulo 24 matters, since a sum is a multiple of 24 exactly when the two residues are complementary.

## Approach

Sweep left to right keeping `cnt[r]` = how many earlier elements have residue `r` modulo 24. For the current `x`, every earlier element with residue `(24 - x % 24) % 24` forms a complete day with it, so add that bucket and then insert `x`. The outer `% 24` matters: when `x % 24 == 0` the complement is 24, and the extra modulo maps it back to 0 so zeros pair with zeros.

```text
cnt[0..23] = 0
ans = 0
for x in hours:
    r = x % 24
    ans += cnt[(24 - r) % 24]
    cnt[r] += 1
return ans
```

When the loop reaches index `j`, `cnt` contains exactly the elements with index `< j`, so each pair `(i, j)` is counted once, at its larger index, and never again. Two residues in `0..23` sum to a multiple of 24 exactly when they are both 0, both 12, or complementary to 24 - and the single bucket `(24 - r) % 24` covers all of those cases. Hence `ans` ends as the number of valid pairs.

## Complexity

- **Time:** `O(n)` - one pass with `O(1)` bucket work per element.
- **Space:** `O(1)` - a fixed array of 24 counts.

## Edge cases

- Two elements with residue 0: `(24 - 0) % 24 = 0`, so they find each other.
- Residues 12 and 12: the complement of 12 is 12.
- `[12, 12, 30, 24, 24]`: residues `12, 12, 6, 0, 0` produce `0 + 1 + 0 + 0 + 1 = 2`.
- A single element: no pairs, returns 0.
- Values up to `10^9`: only the residue is stored, so nothing overflows.
- Duplicates are counted with multiplicity because buckets store counts, not a set.
