Now `word` may repeat letters, up to $10^5$ characters. A letter's push cost depends only on its position on its key, so every occurrence of the same letter pays that cost. The naive trap is to look at positions in the word - only the frequency of each distinct letter matters.

## The key observation

Let $f_\ell$ be how often letter $\ell$ occurs and $p_\ell$ its push cost. The total is $\sum f_\ell p_\ell$. The available push costs are again eight 1s, eight 2s, and so on, and each of the at most 26 distinct letters takes one. By the rearrangement inequality the sum is minimized by pairing the largest frequencies with the smallest costs: if $f_1 \ge f_2$ but $p_1 > p_2$, swapping the costs changes the total by $(f_1 - f_2)(p_2 - p_1) \le 0$.

## Approach

Count the letters, sort the frequencies descending and charge the `i`-th one `i // 8 + 1` pushes. Zero frequencies contribute nothing, so iterating all 26 entries is fine.

```text
cnt = frequency of each letter in word
freqs = sort(cnt.values(), descending)
ans = 0
for i, f in enumerate(freqs):
    ans += (i // 8 + 1) * f
return ans
```

Correctness: after sorting, the `i`-th largest frequency is paired with cost `i // 8 + 1`, the `i`-th smallest available slot. The swap argument shows that any other pairing is no better, so this is optimal among all mappings. Which letter goes on which key is irrelevant - only the multiset of costs is constrained - so optimizing the pairing is enough.

## Complexity

- **Time:** $O(n)$ to count plus $O(26 \log 26)$ to sort, so $O(n)$ overall.
- **Space:** $O(1)$ beyond the input - a 26-entry table.

## Edge cases

- One distinct letter: all of it lands on the first slot of one key, so the cost is its frequency.
- Fewer than 8 distinct letters: every letter costs one push.
- All letters identical with `n = 10^5`: the answer is $10^5$.
- Ties in frequency: any order among equal values gives the same total.
- Letters absent from the word: frequency 0, no effect.
