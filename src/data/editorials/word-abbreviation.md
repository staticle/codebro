Each word starts as first letter + number of skipped letters + last letter, and colliding abbreviations are resolved by extending the shared prefix until they differ; if the final abbreviation is not shorter than the word, the word itself is kept. With up to 400 words of length 400, the naive loop that regroups and extends prefixes round after round is slow and fiddly. The reference solution builds a trie per collision group and reads off the minimal unique prefix directly.

## Approach

Two words can only ever collide if they have the same length and the same last character - the skipped count and the final letter are part of the abbreviation. So group the words by `(length, last character)` and insert each group into its own trie, where every node counts how many words pass through it.

For a word `w` of length `m`, walk its trie:

- Increase the prefix length `cnt` and descend one node per character.
- The first node whose count is 1 has a prefix shared with no other word in the group - that is the minimal unique prefix; stop.
- If no node is unique, `cnt` ends at `m`.

Then decide the output: if `cnt + 2 >= m`, an abbreviation cannot beat the word (prefix, at least one digit and the last letter already fill it), so keep `w`. Otherwise emit `w[:cnt] + str(m - cnt - 1) + w[-1]`.

```text
for w in words:
    insert w into tries[(len(w), w[-1])]     # each node counts words through it

for w in words:
    m = len(w)
    node = root of tries[(m, w[-1])]
    cnt = 0
    for c in w:
        cnt += 1
        node = node.child[c]
        if node.count == 1:
            break
    if cnt + 2 >= m:
        answer.append(w)
    else:
        answer.append(w[:cnt] + str(m - cnt - 1) + w[-1])
```

Correctness: a node's count is exactly the number of group words having that prefix, so the first node with count 1 is the shortest prefix that distinguishes `w` from every other word in its group - any shorter prefix is shared and would abbreviate two words identically. The rest of the abbreviation (count and last letter) is determined by `m` and the last character, so group-mates with different unique prefixes get distinct abbreviations, and words from different groups can never collide: parsing an abbreviation from the right recovers the last letter, then the digit block, then the prefix, which determines the length. The keep test is also exact: when `m - cnt - 1 >= 2`, the abbreviation has `cnt + digits + 1` characters with `digits < m - cnt - 1`, hence is strictly shorter than `m`; when `m - cnt - 1 <= 1` it is not shorter.

## Complexity

- **Time:** `O(total characters)` - each trie insertion and each search walks at most one word length, and grouping is linear.
- **Space:** `O(total characters)` for the tries.

## Edge cases

- Two-letter words: always kept, e.g. `"aa"`.
- `["aa","aaa"]`: different lengths, hence different groups, and both are kept.
- Words that are prefixes of others: impossible within a group (same length), so the trie walk always reaches a unique node.
- A group of one word: the first character is already unique, giving abbreviations like `"i6t"` for `"internet"`.
- A long shared prefix: `"internal"` and `"interval"` share `"inter"`, so the prefix must reach 6, after which `6 + 2 >= 8` keeps both words.
- If the prefix must extend to the whole word, the word is kept.
