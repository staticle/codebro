We may swap two characters once (or not at all) and want the longest substring in which every character is the same. The length is up to `2 * 10^4`. The naive trap is to try all swap pairs - `O(n^2)` of them - or to assume the answer is just the longest run plus one; a swap can join two runs separated by exactly one different character.

## The key observation

A swap changes exactly one position. So after the swap, a block of equal characters can span at most two original runs of that character, and only if the runs are separated by exactly one other character. Within that span, the block contains all of the two runs plus possibly one character brought in from elsewhere - never more than the total count of that character in the string. Hence for a run of length `l` followed (after one different character) by a run of length `r`, the best block is `min(l + r + 1, count(c))`. When no second run follows, `r = 0` and the same formula extends a run into a neighbouring slot by one.

## Approach

- Count occurrences of each letter.
- Scan runs left to right. For the run `text[i..j)` of letter `c`, let `l = j - i`.
- Starting at `j + 1`, measure the next run `r` of `c` (it is non-zero only when exactly one different character separates the runs).
- Update the answer with `min(l + r + 1, count(c))`.
- Continue from `j`, so every run is considered as the left run exactly once.

```text
cnt = counts of each letter
ans = 0; i = 0
while i < n:
    j = i; while j < n and text[j] == text[i]: j += 1
    l = j - i
    k = j + 1; while k < n and text[k] == text[i]: k += 1
    r = k - j - 1
    ans = max(ans, min(l + r + 1, cnt[text[i]]))
    i = j
return ans
```

The scan considers every pair of runs separated by a single character, since each run is visited once as the left side. The formula is an upper bound: a post-swap block of `c` covers at most two runs and at most all `c`s in the string. It is also achievable: `l + r` comes from swapping the separator with a `c` from one of the runs, and the extra `+1` when `count(c) > l + r` comes from swapping the separator with a `c` from outside. Taking the maximum over runs gives the optimum.

## Complexity

- **Time:** `O(n)` - each character is examined a constant number of times.
- **Space:** `O(1)` - a 26-entry count array.

## Edge cases

- All identical characters: one run, `r = 0`, capped by `count(c) = l`, returns `n`.
- A single character: returns 1.
- Two runs split by one character: `"aaabaaa"` gives `min(3+3+1, 6) = 6`.
- Runs split by two characters cannot be joined: `"aabbaa"` gives `min(2+0+1, 4) = 3`.
- A letter appearing in several distant runs: the cap `count(c)` prevents overcounting.
