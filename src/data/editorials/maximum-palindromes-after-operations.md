You are given `words` and may swap any two characters, from the same word or different ones, any number of times; the goal is to maximize how many words can end up palindromes. Swaps only move characters around, so what matters is the multiset of all characters and the fixed lengths of the words - not which word originally held which letter. The tempting trap is to reason about swaps word by word or to simulate them; a much simpler accounting works.

## The key observation

A palindrome of length `L` needs `L // 2` matching character pairs and, for odd `L`, one free middle character. Globally, if there are `s` characters and `odd` characters have an odd total count, then `s - odd` characters can be paired. The leftover singles can serve as middles. Since every word's length is fixed, the only decision is which words to make palindromes, and filling shorter words first is optimal because they cost fewer pairs.

## Approach

- Scan every word: add its length to `s` and XOR a 26-bit mask for each character, so the final mask marks exactly the letters with odd counts.
- Subtract `popcount(mask)` from `s`: what remains is the number of characters that come in pairs.
- Sort the words by length.
- For each word in that order, its price is `len(word) // 2 * 2` characters of pair budget. If paying would make the budget negative, stop; otherwise pay and count one more palindrome.

```text
s = 0
mask = 0
for w in words:
    s += len(w)
    for c in w:
        mask ^= 1 << (c - 'a')
s -= popcount(mask)

sort words by length
ans = 0
for w in words:
    s -= len(w) // 2 * 2
    if s < 0: break
    ans += 1
return ans
```

Each palindrome consumes exactly `len // 2` pairs, and the pair budget is a hard upper bound on how many such pairs can exist, so the greedy never claims more than is possible. Processing lengths in increasing order maximizes the count: if some set of `k` words is feasible, replacing any chosen word with a shorter unchosen one keeps it feasible, so the `k` shortest words are always the best candidates. An odd-length word's middle slot is filled from the leftover unpaired characters, and surplus characters may simply be discarded. The loop accepts a prefix of the sorted list and stops at the first unaffordable word; because costs are non-decreasing, no later word could fit either.

## Complexity

- **Time:** `O(total characters + n log n)` for the scan and the sort.
- **Space:** `O(1)` extra besides the sorted input - the mask is 26 bits.

## Edge cases

- All words already palindromes: the pair budget covers every word.
- Many one-letter words: `len // 2 == 0`, so each is free and all count.
- A single word: it can always be rearranged into a palindrome, answer `1`.
- Duplicate characters spread across words are pooled, so cross-word swaps need no special handling.
- A budget of exactly zero after paying for a word still counts that word.
