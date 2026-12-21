Given two equal-length strings, decide whether every letter's frequency differs by at most 3. With `n <= 100` almost anything works, but the clean solution is one 26-slot frequency array: increment for `word1`, decrement for `word2`, then demand every slot lies in `[-3, 3]`. The naive trap is comparing letter by letter, or only checking letters that appear in both strings - a letter present in one and absent from the other has a difference equal to its full frequency.

## Approach

Accumulate the signed difference per letter, then scan all 26 slots. The two loops are linear and the final scan is constant.

```text
cnt = [0] * 26
for c in word1: cnt[c] += 1
for c in word2: cnt[c] -= 1
for x in cnt:
    if abs(x) > 3: return false
return true
```

After the two loops, `cnt[x] = freq(word1, x) - freq(word2, x)` for each letter, including letters absent from both (difference 0). The strings are almost equivalent exactly when every difference has absolute value at most 3, which is precisely what the final scan tests - no letter is skipped, so the one-sided cases are covered too.

## Complexity

- **Time:** `O(n + 26)` = `O(n)` - two passes over the strings plus a fixed scan.
- **Space:** `O(26)` = `O(1)`.

## Edge cases

- Identical strings: all differences are 0, true.
- A difference of exactly 3 is allowed; 4 is not.
- A letter appearing only in one string: its difference is its frequency, so four copies of it fail.
- Different single characters, e.g. `"a"` vs `"b"`: differences 1 and -1, both within 3, so true.
- Lengths are equal by the constraints, so the differences sum to 0 - the check does not need this, but it holds.
- Letters beyond `'z'` cannot occur; the array covers exactly the lowercase alphabet.
