Each word maps to a single letter: sum the weights of its characters, take the result modulo 26, and decode it under reverse alphabetical order, where residue 0 is `'z'` and residue 25 is `'a'`. The answer concatenates the mapped letters over all words in order. The constraints are tiny - at most 100 words of length 10 - so the traps are bookkeeping, not performance: applying the modulus to the total (not before summing) and honoring the reversed alphabet.

## Approach

For each word, accumulate `weights[ord(c) - ord('a')]` over its characters. The Python reference sums first and takes `s % 26` at the end; the TypeScript reference reduces while accumulating, `s = (s + weights[...]) % 26`, which lands on the same residue with smaller intermediates. The mapped letter is the alphabet character at index `25 - residue`: residue 0 becomes `'z'` and residue 25 becomes `'a'`. Append `ascii_lowercase[25 - s % 26]` (or `String.fromCharCode(97 + (25 - s))`) per word and join.

```text
ans = []
for w in words:
    s = sum of weights[ord(c) - ord('a')] for c in w
    ans.append(letter at alphabet index 25 - (s mod 26))
return concatenation of ans
```

Correctness: the map `residue -> 25 - residue` is a bijection from $\{0, \dots, 25\}$ onto the letters with exactly the required reversal, so every weight total decodes to one well-defined character. Summing then reducing equals reducing at any point in the sum because modular reduction is compatible with addition, which is why the two reference variants agree. Iterating the words in order and joining preserves the required output order, and `ord(c) - ord('a')` is precisely the index of the character's weight.

## Complexity

- **Time:** $O(\sum |words_i|)$ - at most 1000 character lookups in total.
- **Space:** $O(1)$ beyond the output string.

## Edge cases

- A word with residue 0 maps to `'z'`, not `'a'`; the reversal is the whole point of the mapping.
- Weights are at least 1, so a word's sum is never 0, but residue 0 is still reachable (e.g. a sum of 26).
- A single word produces a one-character answer.
- With all weights 1 the residue is the word length mod 26: `"a"`, `"b"`, `"c"` all have length 1 and map to `'y'`.
