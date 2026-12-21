We are given a list of words, a multiset of single letters, and a score for each letter. We may choose any subset of words, but each chosen word must be spellable from the shared letter pool, and each letter is consumed once. The goal is the maximum total score. The small constraint on the words - at most 14 - is the signal: there are only $2^{14} = 16384$ subsets. The naive traps are greedily taking the highest-scoring words or optimizing each word independently; words compete for the same letters, and the first example shows that `"dad" + "good"` beats the individually attractive `"dad" + "dog"`.

## Approach

Count how many of each letter are available, then enumerate every subset mask from 0 to $2^n - 1$:

1. For the mask, tally the letters of all selected words (the reference concatenates the selected words and builds a `Counter`).
2. If any letter's tally exceeds the available count, discard the mask.
3. Otherwise compute the mask's score as $\sum \text{count}[c] \cdot \text{score}[c]$ and keep the maximum.

```text
available = count of each letter in letters
best = 0
for mask in 0 .. (1 << n) - 1:
    used = counter of letters in words[j] for every j with bit j set
    if any used[c] > available[c]:
        continue
    total = sum(used[c] * score[c] for c in used)
    best = max(best, total)
return best
```

Every feasible selection of words is exactly one mask, and the mask is feasible exactly when its letter tally fits the pool, so the check is neither too strict nor too loose. The score computed for a feasible mask is the true score of that selection, since scores are additive per letter occurrence. Taking the maximum over all masks therefore covers every valid set and can only return the score of one, which is the optimum. The empty mask always passes with score 0, so `best` is well-defined even when nothing can be formed.

## Complexity

- **Time:** $O(2^n \cdot L)$ where $L \le 15n$ is the total length of the selected words - each mask is tallied and scored in one pass over its letters. With $n = 14$ this is a few million operations.
- **Space:** $O(L + 26)$ for the joined string and per-letter counters, i.e. constant in practice.

## Edge cases

- No word is spellable from the letters: the empty mask wins with 0.
- Duplicate words in the list: they are distinct entries and may both be selected if the pool allows.
- Letters with score 0 still count against availability.
- Repeated letters in `letters`: the counts, not the list length, drive feasibility.
- A word using a letter absent from `letters` can never be selected.
- Every word selectable: the answer is the sum of all word scores.
- A zero-length word (not possible under the constraints) would be free score; the enumeration handles it.
