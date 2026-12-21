Rearrange only the vowels of `s` so that the vowels appear in non-increasing order of their frequency, breaking ties by first occurrence in `s`. Consonants stay put; only the vowel positions are refilled. With $|s|$ up to $10^5$, counting passes over the string are fine - the trap is treating this as "sort the vowels" in the naive sense and losing the tie-breaking rule.

## The key observation

There are at most five distinct vowels. The output is fully determined by which vowel fills which vowel slot: the first `cnt` slots in string order get the most frequent vowel, the next group gets the second, and so on. So the work is to produce the ordering of the distinct vowels - sort them by descending frequency - and then pour them back into the vowel positions group by group. The tie-break "by first occurrence" falls out of stability: collect the distinct vowels in first-occurrence order, then apply a stable sort keyed by `-count`.

## Approach

- Scan `s` once: record each vowel the first time it appears (into a `vowels` list) and tally counts.
- Stable-sort `vowels` by `-cnt[vowel]`; ties keep first-occurrence order.
- Convert `s` to a character list and scan it again; every vowel position consumes the current vowel from the sorted list, decrementing that vowel's remaining count. When a vowel's count reaches zero, advance to the next vowel in the list.
- Join and return.

```text
vowels = distinct vowels of s in first-occurrence order
cnt = frequency of each vowel
sort vowels by -cnt, stably
i = 0
for each position k of s holding a vowel:
    c = vowels[i]
    s[k] = c
    cnt[c] -= 1
    if cnt[c] == 0: i += 1
return s
```

The invariant is that the vowel positions, in string order, receive vowels in exactly the required group order: `vowels[0]` fills the first `cnt[vowels[0]]` vowel slots because its count only hits zero after that many assignments, then `vowels[1]` takes over, and so on. Since `vowels` was collected in first-occurrence order and sorted stably, groups of equal frequency stay in first-occurrence order. Every vowel slot is filled exactly once - the number of assignments equals the total vowel count - and consonants are untouched, so the result is a rearrangement of the original vowels, never a change of multiset.

## Complexity

- **Time:** $O(|s| + 5 \log 5)$ - two linear scans; sorting at most five items.
- **Space:** $O(|s|)$ for the character list.

## Edge cases

- All vowels tied (each appears once): stable order equals first occurrence, string unchanged, e.g. `"baeiou"`.
- No vowels: nothing moves; the second scan skips every position.
- One vowel dominating: all vowel slots become that letter, e.g. `"aeiaaioooa"` -> `"aaaaoooiie"`.
- A vowel whose count is exhausted exactly at the string end: the advancing pointer never runs past the list.