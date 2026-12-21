Among all palindromic permutations of `s`, return the lexicographically smallest one strictly greater than `target`, or `""`. With `n` up to 300 there can be astronomically many permutations, so enumeration is out; the structure of palindromes is what makes this tractable.

## The key observation

A palindrome of length `n` is fully determined by its first `n // 2` characters plus, when `n` is odd, the middle character. So a palindromic permutation exists if and only if at most one letter has odd frequency, and comparing two equal-length palindromes reduces to comparing their halves - the left half decides the comparison before the middle or mirrored right half can matter (if the halves are equal, odd `n` falls back to the middle letter).

## Approach

The reference works entirely on the half: it computes `half[c] = freq[c] // 2`, greedily consumes the longest prefix of `target`'s half that the letters can supply, then searches for the smallest half that is strictly greater than `target`'s half. It scans a divergence position `pos` from the largest feasible index downward (more shared prefix means a smaller candidate), and at each `pos` takes the smallest available letter greater than `target_half[pos]`, then fills the remaining half slots with the leftover letters in ascending order. The first candidate passing `cand > target` is returned. If the whole half of `target` was matched, that exact candidate is checked separately, since only an odd middle letter can make it strictly greater.

```text
freq = letter counts of s
if more than one letter has odd frequency: return ""
half[c] = freq[c] // 2; middle = the odd-frequency letter (or none)
th = first n//2 characters of target
matched = longest prefix of th consumable from half
if matched == n//2:
    cand = build(left=th, middle, n)
    if cand > target: return cand
for pos from (n//2 - 1 if matched == n//2 else matched) down to 0:
    verify th[0..pos-1] is consumable from half
    for c from th[pos] + 1 to 'z':
        if half[c] > 0:
            left = th[0..pos-1] + c + all leftover letters ascending
            cand = build(left, middle, n)
            if cand > target: return cand
return ""
```

The invariant: any valid palindrome's half `H` satisfies `H > th`, and since letters beyond `matched` cannot match `th` at all, `H` must diverge from `th` at some position `pos <= matched` with `H[pos] > th[pos]`. The scan tries exactly those positions in descending order, and at each position the smallest larger letter plus the ascending fill gives the smallest possible `H` for that position. Hence the first returned candidate is the smallest valid palindrome.

## Complexity

- **Time:** $O(n \cdot 26)$ in the worst case - each of up to `n // 2` positions scans at most 26 letters.
- **Space:** $O(n)$.

## Edge cases

- Two or more odd-frequency letters: no palindromic permutation exists at all.
- Even `n` whose best half equals `target`'s half: the palindrome equals `target` and must be rejected.
- Odd `n`: equality of halves still allows strictness through the middle letter.
- `n == 1`: the half is empty; the single letter is compared directly against `target`.
- The answer must be strictly greater - matching `target` exactly is not enough.