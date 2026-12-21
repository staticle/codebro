You are given a string `s` and a limit, and must build the lexicographically largest string from its characters in which no letter repeats more than `repeatLimit` times in a row; not all characters must be used. With up to `10^5` characters, anything that sorts and then backtracks over placements is too slow or too complicated. The structure that saves us is greedy: lexicographic order means we always want the largest available letter next, and the only reason to ever place a smaller letter is to reset a run.

## The key observation

Process letters from `z` down to `a` with counts. For the current largest letter `i`, append up to `repeatLimit` copies. If copies remain, one separator of the next-largest available letter (strictly smaller than `i`) is appended, and then the block of `i` can continue. If no smaller letter remains, nothing more can be placed - the remaining copies of `i` are stuck, and unused characters are allowed - so stop.

## Approach

Keep a 26-slot count array and a pointer `j` to the largest available letter below the current one. For each `i` from 25 down to 0, clamp `j` to `i - 1`, then repeat: append `min(repeatLimit, cnt[i])` copies of `i`; if copies of `i` remain, move `j` down past empty letters and append one copy of `j`, decrementing its count.

```text
cnt = frequency of each letter in s
ans = ""
j = 24
for i = 25 down to 0:
    j = min(i - 1, j)
    repeat:
        x = min(repeatLimit, cnt[i])
        cnt[i] -= x
        append x copies of letter i
        if cnt[i] == 0: break
        while j >= 0 and cnt[j] == 0: j -= 1
        if j < 0: break
        append one copy of letter j
        cnt[j] -= 1
return ans
```

The invariant is that each appended character is the largest that can legally be appended: `i` while its run is below the limit (all larger letters are exhausted thanks to the descending order), otherwise the largest smaller available `j`, which is the least costly way to break the run. Choosing the largest possible next character at every step yields the lexicographically largest result, and when no smaller letter exists, no continuation is legal at all, so stopping is optimal.

## Complexity

- **Time:** `O(n + 26)` - every inner iteration appends at least one character and consumes it, and `j` only moves down.
- **Space:** `O(26 + n)` - counts plus the output.

## Edge cases

- `"a"` with limit 1: `"a"`.
- `"aa"` with limit 1: `"a"` - no separator exists.
- `"aaaaa"` with limit 2: `"aa"`.
- `"cczazcc"` with limit 3: `"zzcccac"`.
- `"aababab"` with limit 2: `"bbabaa"`.
- Letters with zero count are skipped by the `j` pointer; letters above `i` never reappear.
