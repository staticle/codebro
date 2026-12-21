Scan a DNA string for every 10-letter window that appears more than once, and return each repeated window once, in any order. With up to `10^5` characters, comparing all pairs of windows is quadratic, and even collecting windows in a set and rechecking occurrences is easy to get wrong (duplicates in the answer, or windows counted once instead of by occurrence). The direct fix is a hash map from window to occurrence count, filled in a single pass.

## Approach

Slide a length-10 window from left to right. Increment its count and, the moment a count becomes exactly 2, append the window to the answer. The `== 2` test is what deduplicates: later occurrences push the count to 3, 4, ..., but never back to 2.

```text
cnt = Counter()
ans = []
for i in 0 .. len(s) - 10:
    t = s[i : i + 10]
    cnt[t] += 1
    if cnt[t] == 2:
        ans.append(t)
return ans
```

Every 10-letter substring occurs at exactly one window position (overlaps included), so after the pass `cnt[t]` equals the true number of occurrences of `t`. A window is appended precisely when its second occurrence is processed: at that point it is known to repeat, and before that it was not. Since the count strictly increases per window, each repeated window is appended exactly once. The answer is therefore exactly the set of windows with at least two occurrences.

(With a 4-letter alphabet each window can also be encoded in 20 bits - rolling the code and using integer sets - but the string-keyed map above is the reference solution and is already linear in the input size.)

## Complexity

- **Time:** `O(n * 10) = O(n)` - one window per position, constant-length slicing and hashing.
- **Space:** `O(n)` - up to `n - 9` distinct windows keyed in the map, each of length 10.

## Edge cases

- `len(s) < 10`: no window, empty answer.
- All identical letters (`"AAAAAAAAAAAAA"`): the single 10-window repeats and is returned once.
- A window occurring three or more times: still returned once.
- Overlapping repeats (a run of the same letter) count as repeats.
