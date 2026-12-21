We want the longest string that is a concatenation of a subsequence of `arr` with no repeated character. Each chosen string must itself have distinct letters, and no letter may appear in two chosen strings. With at most 16 strings and 26 letters, what matters is not which strings were used but which letters are used: two subsequences with the same letter set have exactly the same future options. The naive trap is enumerating all $2^{16}$ subsequences and rebuilding or re-validating each concatenation, which repeats the same character checks and carries whole strings around; compressing each choice to a 26-bit letter mask removes both costs.

## Approach

Represent a set of letters as a 26-bit integer. Start with the list `s = [0]` for the empty set. For each string, build its own mask bit by bit; if a letter repeats inside the string, discard it entirely (mask 0), since no valid concatenation can ever contain it. Otherwise, for every mask in the list that is disjoint from it, append the union. After all strings, the answer is the largest popcount in the list.

The reference keeps the reachable masks in a flat list and does `s.extend((x | y) for y in s if (x & y) == 0)` for each usable string mask `x`. Every appended entry contains all bits of `x`, so the filter rejects it and the iteration over the growing list terminates. Duplicate masks can accumulate, which is harmless because only the maximum popcount is read.

```text
s = [0]
for t in arr:
    x = 0
    for c in t:
        if x has bit(c): x = 0; break
        x |= bit(c)
    if x != 0:
        s.extend(x | y for y in s if (x & y) == 0)
return max(popcount(x) for x in s)
```

After the first $i$ strings, `s` contains exactly the letter masks realizable by some valid concatenation of a subsequence of those strings. Initially only the empty mask is realizable. For the next string with mask $x$, a valid concatenation either ignores it, keeping an old mask, or appends it to a previous concatenation with mask $y$ disjoint from $x$, producing $x \mid y$; the update adds exactly those unions and keeps everything else, so the invariant survives. A string that repeats a letter can never be part of a valid concatenation, so skipping it loses nothing. At the end each mask's popcount is the length of a realizable concatenation, and the maximum is the answer.

## Complexity

- **Time:** $O(n \cdot 2^n)$ - the list starts at one entry and at most doubles per string, so it holds at most $2^n$ entries, and each of the $n$ strings scans it once.
- **Space:** $O(2^n)$ for the mask list.

## Edge cases

- A string with a repeated letter is discarded; it cannot appear in any answer.
- Strings that share letters force a choice; the DP keeps both alternatives.
- Pairwise disjoint strings: the answer is the sum of all lengths.
- A single string covering all 26 letters: the answer is 26.
- Many strings with the same mask: duplicates are harmless, the maximum is unchanged.
