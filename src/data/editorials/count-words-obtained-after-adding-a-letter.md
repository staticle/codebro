Each word has distinct lowercase letters, and a target is obtainable from a start word by adding exactly one letter that is not already present and then rearranging freely. Rearranging means order is irrelevant: only the *set* of letters matters. The naive trap is to compare every start word with every target word and sort or count letters each time - with up to $5 \cdot 10^4$ words on each side, that is far too slow - or to forget that the added letter must be new, so the target must have exactly one more distinct letter.

## The key observation

A word is fully described by a 26-bit mask: bit $c$ is set when letter $c$ occurs. Since no letter repeats within a word, the mask loses nothing. A target with mask `x` is obtainable iff for some letter `c` in it, `x` with bit `c` cleared is the mask of some start word. That single check encodes both conditions: the start mask is a subset with exactly one fewer letter, and the missing letter is exactly `c`.

## Approach

Insert every start mask into a hash set. For each target, compute its mask, then try clearing each of its letters in turn; if any cleared mask is in the set, count the target once and stop.

```text
starts = empty set
for w in startWords:
    starts.add(mask(w))
ans = 0
for w in targetWords:
    x = mask(w)
    for c in w:
        if (x xor (1 << (ord(c) - 97))) in starts:
            ans += 1
            break
return ans
```

The invariant is that `starts` holds exactly the masks of the start words, and clearing one bit from a target mask yields the mask of a word that differs by that one letter. If it is present, the conversion is possible: take that start word, append the cleared letter (absent from it because the target's letters are distinct), and rearrange into the target. If no single-bit clearing is present, no start word can be one letter away, so the target is impossible. The `break` guarantees each target contributes at most once even when several letters would work.

## Complexity

- **Time:** $O(L)$ where $L$ is the total number of characters across all words - each word is masked once and each letter is tried once, all with $O(1)$ bit operations.
- **Space:** $O(|startWords|)$ for the set of masks.

## Edge cases

- A target shorter than or equal to every start word: no cleared mask can match, so it is not counted.
- Duplicate start words: the set stores their mask once - harmless.
- A target whose one-letter-removed mask matches multiple starts: counted once because of the `break`.
- Single-letter targets: checked against the empty mask, but start words have at least one letter, so they do not match.
- Different targets that reduce to the same mask: each is counted independently.
