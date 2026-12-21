Each round deletes the first remaining occurrence of every letter from `a` to `z`; the answer is the string just before the round that empties it. With up to `5 * 10^5` characters you could simulate with 26 pointers, but there is a direct characterization. The trap is rebuilding the string each round, which is quadratic.

## The key observation

A letter that occurs `f` times loses one occurrence per round, so it disappears in round `f`. The final round is round `mx`, where `mx` is the maximum frequency, so just before it exactly the letters with frequency `mx` remain - one occurrence each - and every other letter is already gone.

Which occurrence of such a letter survives? Rounds always delete the earliest remaining occurrence, so the survivor is the last occurrence in the original string. Therefore the answer is: take the letters whose count equals `mx`, each represented by its last occurrence, and read them in the original order.

## Approach

- Count frequencies with a hash map (or 26 counters).
- Find `mx`, the largest frequency.
- Record the last index of every letter.
- Walk the string once; append `c` only when `cnt[c] == mx` and `i` is the last occurrence of `c`.

```text
cnt = frequency map of s
mx = max(cnt.values())
last = {}
for i, c in s:
    last[c] = i

ans = ""
for i, c in s:
    if cnt[c] == mx and last[c] == i:
        ans += c
return ans
```

After `r` rounds a letter `c` has `max(cnt[c] - r, 0)` occurrences left, so the string is non-empty before round `r` if and only if some letter has count at least `r`. The last non-empty state is before round `mx`. At that point exactly the letters with `cnt[c] == mx` remain, once each: letters with smaller counts are exhausted, and a letter with count `mx` was touched every round and has one occurrence left. Because each round removes occurrences left to right, that survivor is the last occurrence, and walking the original string appends the survivors in their original relative order - the same order the rounds would leave them in.

## Complexity

- **Time:** `O(n)` - one pass to count, one to record last positions, one to build the answer.
- **Space:** `O(1)` beyond the output - at most 26 counters and positions.

## Edge cases

- All characters distinct (`"abcd"`): `mx == 1`, every character is at its last occurrence, answer `"abcd"`.
- One repeated character (`"aaaa"`): answer `"a"`.
- Ties (`"abab"`): both counts are `2`, survivors are `a` then `b`, answer `"ab"`.
- A single character: it is both max and last, answer is that character.
- Letters that appear once while others repeat many times are correctly excluded.
