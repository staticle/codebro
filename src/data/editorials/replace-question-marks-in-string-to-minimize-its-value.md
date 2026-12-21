For `t` of length `m`, `cost(i)` is the number of earlier characters equal to `t[i]`, and the value of `t` is the sum of `cost(i)`. We must replace every `'?'` in `s` with a lowercase letter to minimize the value, and among minimizers return the lexicographically smallest string. With `|s| <= 10^5`, assigning letters position by position without understanding the objective is the trap: a locally cheap letter can leave an expensive frequency distribution later.

## The key observation

Group the total by letter. If a letter occurs `f` times, each pair of its occurrences contributes exactly 1 - the later occurrence counts the earlier one - so the value is `sum over letters C(f, 2)`. Positions are irrelevant; only the final frequencies matter. Adding one occurrence of a letter with current frequency `f` raises the value by `f`, a marginal cost that only grows. Therefore each `'?'` should go to the currently least frequent letter: the greedy is optimal by an exchange argument, and ties should go to the smallest letter.

## Approach

Count the existing letters, put all 26 `(count, letter)` pairs into a min-heap, and for each `'?'` pop the minimum, record its letter, and push it back with count + 1. That produces the optimal multiset of replacement letters. To get the lexicographically smallest string among all optimal placements, sort the chosen letters and fill the `'?'` positions from left to right: the earliest `'?'` gets the smallest available letter, and so on.

```text
cnt = counts of letters in s
pq = min-heap of (cnt[c], c) for c in 'a'..'z'
chosen = []
repeat s.count('?'):
    (v, c) = pq.pop_min()
    chosen.append(c)
    pq.push((v + 1, c))
sort(chosen)
fill each '?' of s, left to right, with chosen in order
return s
```

Why correct: if an assignment gives a `'?'` to a letter with frequency `f_a` while another letter has frequency `f_b < f_a`, swapping the assignment changes the total by `f_b - f_a <= 0`; repeated swaps reach the greedy multiset without increasing the value, and the heap computes exactly that multiset. Since the value depends only on frequencies, every ordering of the multiset is equally good, and filling sorted letters into `'?'` positions left to right is the lexicographically smallest ordering.

## Complexity

- **Time:** `O(|s| + q log 26) = O(|s|)`, with `q` question marks.
- **Space:** `O(q)` for the chosen letters plus 26 counters.

## Edge cases

- No `'?'`: the loop is skipped and `s` is unchanged.
- `"???"`: chosen are `a`, `b`, `c`, giving `"abc"`.
- `"a?a?"`: `a` has count 2, so the chosen letters are `b`, `c`, giving `"abac"`.
- Many letters tied at zero: the heap's letter tie-break keeps the result lexicographically minimal.
- A single `"?"`: `"a"`.
