We need the inclusive intervals of every maximal run of at least three equal characters, in increasing order. The string has at most 1000 characters. The naive trap is a per-index expansion: for each index, walk left and right to measure its run, which revisits the same run $O(n)$ times per long run - $O(n^2)$ work in total - and produces duplicates that must be deduplicated afterwards. Advancing past each run after measuring it removes both problems.

## Approach

Keep `i` at the start of the current run. Let `j` advance while `s[j]` equals `s[i]`; when it stops, `[i, j-1]` is the maximal run. If its length `j - i` is at least 3, append `[i, j-1]`. Then set `i = j` to begin the next run. Return the collected intervals.

```text
i = 0
ans = []
while i < n:
    j = i
    while j < n and s[j] == s[i]:
        j += 1
    if j - i >= 3:
        ans.append([i, j - 1])
    i = j
return ans
```

Each iteration measures exactly one maximal run: `i` is always the first index after the previous run (or 0), and `j` stops at the first differing character or at the end, so `[i, j-1]` cannot be extended in either direction. Every run is visited exactly once, and the length test is precisely the definition of a large group. Intervals are appended in the order the runs appear, which is increasing by start index, as required. No interval can be duplicated because runs are disjoint.

## Complexity

- **Time:** $O(n)$ - each index is examined once by `j`, and `i` jumps past the whole run.
- **Space:** $O(1)$ besides the output.

## Edge cases

- String shorter than 3: answer `[]`.
- A run of exactly 3: included, since the test is `>= 3`.
- Whole string one run, `"aaaa"`: `[[0, 3]]`.
- A run at the end of the string: `j` reaches `n`, so `j - 1` is the last index.
- Adjacent runs of different characters: handled one after another, never overlapping.
- Multiple large groups, e.g. `"abcdddeeeeaabbbcd"`: `[[3,5],[6,9],[12,14]]`.
