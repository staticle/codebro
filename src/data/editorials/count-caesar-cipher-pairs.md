You are given up to $10^5$ words of length `m` with `n * m <= 10^5`. Two words are **similar** if one can be turned into the other by repeatedly cyclically shifting every letter of either string ('z' wraps to 'a'), and you must count the index pairs `i < j` whose words are similar. The trap is comparing all pairs: that is up to $10^{10}$ character operations. Similarity is an equivalence relation, so canonicalizing each word into a hashable key collapses the problem to linear time.

## The key observation

Shifting a string by $\delta$ adds $\delta$ to every letter modulo 26. So `s` and `t` are similar exactly when one constant $\delta$ satisfies `t[i] = s[i] + delta (mod 26)` at every position - equivalently, all pairwise differences `t[i] - s[i]` agree. That constant signature is captured by each word's internal offsets from its own first letter.

## Approach

Canonicalize each word: let `k = 'z' - t[0]`, shift every character by `k` modulo 26, and force the first character to `'z'`. The key then records every position's cyclic offset from the first character, with a fixed sentinel first letter. Bucket words by key and sum `v * (v - 1) / 2` over bucket sizes `v`.

```text
cnt = {}
for s in words:
    k = 'z' - s[0]
    t = 'z' + [chr((c - 'a' + k) % 26 + 'a') for c in s[1:]]
    cnt[t] += 1
return sum(v * (v - 1) // 2 for v in cnt.values())
```

Correctness: two words share a canonical key exactly when `(s[i] - s[0]) ≡ (t[i] - t[0]) (mod 26)` for every `i`, which rearranges to `t[i] - s[i]` being the same constant $\delta = t[0] - s[0]$ everywhere - precisely the condition for uniform cyclic shifts to turn one into the other (apply $\delta$ shifts to whichever string needs them; shifting the first letter aligns it with the sentinel). So the buckets are exactly the similarity classes. Every unordered pair of indices inside a class is similar, and summing $\binom{v}{2}$ per bucket counts each such pair once; the `i < j` requirement is absorbed by counting combinations rather than ordered pairs.

## Complexity

- **Time:** $O(n \cdot m)$ to canonicalize and hash each word.
- **Space:** $O(n \cdot m)$ for the bucket map.

## Edge cases

- A single word: no pairs, answer 0.
- Identical words are similar with $\delta = 0$ and pair up normally.
- Length-1 words: every pair is similar; all keys are `"z"`, giving $\binom{n}{2}$.
- The first letter is overwritten with `'z'`, so words that differ by a uniform shift of all letters - including the first - land in the same bucket; that is the point of the canonicalization.
