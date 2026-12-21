`licensePlate` mixes letters, digits and spaces. Ignoring everything that is not a letter and folding case, it defines a multiset of required letters. Among `words`, return the shortest word whose letter counts contain that multiset, and among equally short ones the earliest in the list. There are up to 1000 words of length 15 and the plate has at most 7 characters. The naive traps are treating the plate as a set - `"aBc 12c"` needs two `c`s - and sorting words by length, which breaks the earliest-tie rule; substring search is wrong too, since order does not matter.

## Approach

- Build `need[26]` from the plate, counting only letters, lowercased.
- Keep `ans`, initially empty, and scan `words` in the given order.
- Skip `w` when `ans` is non-empty and `len(w) >= len(ans)`: it cannot improve, and an equal length must keep the earlier word.
- Count `w` into `have[26]` and accept it iff `have[c] >= need[c]` for every letter.
- Because of the skip, each accepted word is strictly shorter than the previous one, so the final `ans` is shortest and earliest among equals. The statement guarantees an answer exists.

```text
need = [0] * 26
for c in licensePlate:
    if c is a letter:
        need[lower(c) - 'a'] += 1

ans = ""
for w in words:
    if ans != "" and len(w) >= len(ans): continue
    have = [0] * 26
    for c in w: have[c - 'a'] += 1
    if for all i: have[i] >= need[i]:
        ans = w
return ans
```

A word is completing exactly when its counts dominate `need`, which is what the check tests. The scan maintains that `ans` is the shortest completing word in the processed prefix, earliest on ties: a new word replaces it only if it is strictly shorter, and only if it completes; otherwise nothing changes. Induction over the list gives the claim at the end, and existence guarantees `ans` is not empty.

## Complexity

- **Time:** `O(|plate| + total length of words)` - each word is counted and compared once, at most `7 + 15000` characters.
- **Space:** `O(1)` - two 26-entry counters.

## Edge cases

- Plate with no letters: `need` is all zeros, every word completes, and the shortest word (earliest among ties) wins.
- Repeated plate letters: `"1s3 PSt"` requires two `s`s, so `"step"` fails and `"steps"` succeeds.
- Digits and spaces are ignored entirely.
- A word of the same length as `ans` is skipped, preserving the earlier one.
- All words completing: the first of the shortest ones wins.
- One word: it must complete by the guarantee, and is returned.
