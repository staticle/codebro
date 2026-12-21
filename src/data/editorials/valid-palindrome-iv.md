Given a lowercase string, decide whether exactly one or two character replacements are enough to make it a palindrome. The string can have `10^5` characters, so trying candidate operations is hopeless, and greedily building a palindrome is not much better - which character to change is rarely unique. What actually matters is how many mirrored pairs already disagree.

## The key observation

Compare `s[i]` with `s[n - 1 - i]` for `i < n - 1 - i`. A single operation changes one character, and one character belongs to exactly one mirrored pair, so an operation can repair at most one mismatched pair (while possibly breaking one matched pair). Therefore `k` mismatched pairs need at least `k` operations. Conversely, each mismatched pair is fixed by copying one side onto the other - one operation per pair - so `k` operations always suffice. When `k = 0` we can still spend one or two operations without breaking the palindrome: change a mirrored pair to the same new letter (or the middle character on an odd-length string). Hence the answer is simply `k <= 2`.

## Approach

- Put one pointer at each end: `i = 0`, `j = n - 1`.
- While `i < j`, count a mismatch when `s[i] != s[j]`, then move both pointers inward.
- Return `true` when the count is at most 2, `false` otherwise.

```text
i = 0
j = len(s) - 1
mismatches = 0
while i < j:
    if s[i] != s[j]:
        mismatches += 1
    i += 1
    j -= 1
return mismatches <= 2
```

The invariant is that after the pointer pair has advanced, `mismatches` equals the number of mirrored pairs outside the current window that disagree. Each iteration examines the next pair from the outside in, so at the end it has counted every pair exactly once. The lower bound (one operation per mismatched pair) shows that more than two mismatches cannot be repaired by two operations, and the construction (fix each pair, or waste operations on a pair that is changed consistently) shows that two or fewer can always be handled with exactly one or two operations, as the statement requires.

## Complexity

- **Time:** `O(n)` - a single pass over half the string.
- **Space:** `O(1)` - two pointers and a counter.

## Edge cases

- Length 1: already a palindrome; one operation keeps it one, so `true`.
- `"aa"`: zero mismatches; two operations can turn it into `"bb"`, so `true`.
- `"ab"`: one mismatch, fixed by one operation, so `true`.
- `"abcdba"`: one mismatched pair, so `true`.
- `"abcdef"`: three mismatched pairs, so `false`.
- An odd-length string: the middle character is never compared and can absorb an operation.
- Already a palindrome of even length: still `true`, since two consistent changes preserve it.
