Decide whether `ransomNote` can be spelled using letters from `magazine`, each magazine letter at most once. Order is irrelevant - only how many of each letter are available matters. The naive trap is to search `magazine` for each character of the note and erase it as you go: that is `O(n * m)` with repeated scans (up to $10^{10}$ at the limits), and string erasure makes it worse. Sorting both strings and comparing is better but still `O((n + m) log(n + m))` and mutates copies. The alphabet is fixed at 26 lowercase letters, which invites a counting solution.

## The key observation

The question is exactly multiset inclusion: for every letter, the count in `ransomNote` must not exceed the count in `magazine`. Nothing about positions or order matters.

## Approach

- Count each letter of `magazine` in a 26-slot array (or a hash counter).
- Walk `ransomNote`, decrementing the count for each letter.
- If any decrement goes below zero, that letter is exhausted (or was never available): return `false`.
- If the walk completes, return `true`.

```text
cnt = [0] * 26
for c in magazine:
    cnt[c] += 1
for c in ransomNote:
    cnt[c] -= 1
    if cnt[c] < 0:
        return false
return true
```

If the answer is true, the algorithm's counts never go negative, and a one-to-one assignment exists by greedily matching each occurrence in the note to a distinct occurrence in the magazine - the counts are a sufficient certificate. If the algorithm returns false, at some prefix the note used more copies of a letter than the magazine holds, so no assignment can exist. Hence the decision is exact. The array version is `O(1)` space because the alphabet size is fixed, while the `Counter` version is `O(Σ)` for the alphabet actually used.

## Complexity

- **Time:** `O(len(magazine) + len(ransomNote))` - one pass over each string.
- **Space:** `O(1)` with a fixed 26-slot array (or `O(Σ)` for a hash counter).

## Edge cases

- `ransomNote` longer than `magazine`: impossible, and the count check catches it.
- A letter in the note that never appears in the magazine: its count goes to `-1` immediately.
- Repeated letters: `"aa"` needs two `a`s; `"aab"` supplies them (example 3).
- Identical strings: all counts return to exactly zero, returns `true`.
- The empty note (outside the given constraints) trivially returns `true`; the loop simply does not run.
