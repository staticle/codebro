Repeatedly delete a word when it is an anagram of its immediate left neighbor, and return the final array. With at most 100 short words, even a literal simulation is cheap, but the key is to see why the deletions need not be simulated. The clean characterization is that a maximal contiguous block of words with the same letter multiset collapses to its first word.

Anagram equivalence is transitive: if `x` and `y` use the same multiset, and `y` and `z` do, then `x` and `z` do too. Inside a block of adjacent equivalent words, deletions keep removing the later members until only the first remains. At a boundary where the multiset changes, the neighbor is no longer an anagram, so the operation stops there. The answer is therefore the first word of every maximal contiguous run of equal multisets.

## Approach

- Start the result with `words[0]`.
- For each later word, compare it with the immediately preceding word in the original array.
- If they are not anagrams, append the current word.
- To compare, first check lengths, then count letters of one word and subtract the letters of the other; a negative count or a leftover count means they differ.

```text
is_anagram(s, t):
    if length(s) != length(t): return false
    cnt = [0] * 26
    for c in s: cnt[c - 'a'] += 1
    for c in t:
        cnt[c - 'a'] -= 1
        if cnt[c - 'a'] < 0: return false
    return true

ans = [words[0]]
for i from 1 through n-1:
    if not is_anagram(words[i-1], words[i]):
        ans.append(words[i])
return ans
```

After processing index `i`, `ans` contains exactly the first word of each maximal constant-multiset run in `words[0..i]`. The induction step is the transitivity argument: if the current word matches the previous multiset it belongs to the same run and is omitted; otherwise it starts a new run and is kept. This is also exactly the state left by any order of legal deletions, which is why the problem guarantees a unique result. The frequency comparison is exact because two words are anagrams precisely when their 26 letter counts agree.

## Complexity

- **Time:** `O(total characters)` - each adjacent pair is compared in time proportional to its word lengths, at most 1000 characters overall.
- **Space:** `O(n)` for the output list plus `O(26)` for the counting array.

## Edge cases

- A single word: returned unchanged.
- All words anagrams of one another: only the first remains.
- No adjacent anagrams: every word is returned.
- Two identical words separated by a different word: both are kept, since only adjacent pairs matter.
- Words of different lengths: immediately not anagrams, so both survive.
- Duplicate words at the start: the duplicate is dropped because it matches its neighbor.
