You are given at most 15 distinct 4-letter lowercase words, and you must find every word square formed by four of them - `top`, `left`, `right`, `bottom` - where the four corner letters agree: `top[0] == left[0]`, `top[3] == right[0]`, `bottom[0] == left[3]` and `bottom[3] == right[3]`. The results must come back sorted lexicographically by the 4-tuple. The trap is reaching for the prefix-trie backtracking of the classic Word Squares problem: with `n <= 15` there are at most $15^4 \approx 50{,}000$ index 4-tuples, so brute force is comfortably fast, and the real subtlety is the required output order.

## Approach

Sort `words` first. Then enumerate all 4-tuples of distinct indices `(i, j, k, h)` with nested loops, assign `top = words[i]`, `left = words[j]`, `right = words[k]`, `bottom = words[h]`, and append the tuple to the answer whenever the four corner conditions hold.

```text
sort(words)
for i in 0 .. n-1:
    for j in 0 .. n-1, j != i:
        for k in 0 .. n-1, k not in {i, j}:
            for h in 0 .. n-1, h not in {i, j, k}:
                if top[0] == left[0] and top[3] == right[0]
                   and bottom[0] == left[3] and bottom[3] == right[3]:
                    emit [top, left, right, bottom]
```

Correctness: a word square is determined by exactly one choice of four distinct indices, and the `j != i`, `k != i, j`, `h != i, j, k` guards ensure no word is reused, matching the "four distinct words" requirement - since all words are distinct, distinct indices mean distinct words. Every valid square is enumerated, and each index tuple is visited exactly once, so nothing is duplicated. The sort is what makes the ordering requirement free: with the words ascending, `words[a] < words[b]` if and only if `a < b`, so the nested loops visit index tuples in lexicographic order, which is exactly lexicographic order of the emitted `(top, left, right, bottom)` tuples. No final sort pass is needed.

## Complexity

- **Time:** $O(n^4)$ for the enumeration with constant-time corner checks, plus $O(n \log n)$ for the sort. At $n = 15$ that is roughly 50 thousand tuples.
- **Space:** $O(1)$ auxiliary beyond the output list.

## Edge cases

- No valid square: return the empty list, as with `["code","cafe","eden","edge"]`.
- Multiple squares: all are emitted in tuple order; the first example yields two.
- The middle letters of each word are unconstrained; only the four corner positions are checked.
- A word cannot pair with itself, since every index guard excludes the previously chosen indices.
