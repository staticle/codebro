Workers are given by `skill` in order, stations by `station` in order, and every worker must get a distinct station whose letter matches, with strictly increasing station indices. Among all valid assignments we want the largest possible gap - the largest difference between the stations of two consecutive workers. The trap is to enumerate assignments or run a position DP over `O(n*m)` states; the maximum gap has a much simpler structure.

## The key observation

Fix a consecutive pair `(i, i+1)`. If `pre[i]` is the earliest station worker `i` can occupy while workers `0..i-1` take their earliest stations, and `suf[i+1]` is the latest station worker `i+1` can occupy while workers `i+2..` take their latest stations, then every assignment has `j_i >= pre[i]` and `j_{i+1} <= suf[i+1]`, so its gap is at most `suf[i+1] - pre[i]`. That bound is achievable: put the prefix at its earliest positions, worker `i` at `pre[i]`, worker `i+1` at `suf[i+1]` and the suffix at its latest positions. The two sides never cross because a valid assignment exists between them.

## Approach

- Backward pass: start `j = m-1`; for `i = n-1` down to `1`, move `j` left until `station[j] == skill[i]`, record `suf[i] = j`, then `j--`. This packs the suffix as far right as possible.
- Forward pass: start `pre = 0`; for `i = 0` to `n-2`, move `pre` right until `station[pre] == skill[i]`, update `ans = max(ans, suf[i+1] - pre)`, then `pre++`.
- Return `ans`, which stays `0` when `n == 1`.

```text
suf = [0] * n
j = m - 1
for i = n - 1 down to 1:
    while station[j] != skill[i]: j -= 1
    suf[i] = j
    j -= 1

ans = 0
pre = 0
for i = 0 to n - 2:
    while station[pre] != skill[i]: pre += 1
    ans = max(ans, suf[i + 1] - pre)
    pre += 1
return ans
```

The greedy passes are exact by induction. Scanning left to right, taking the first matching station leaves the most room for the rest, so after handling workers `0..i-1` the pointer `pre` is the minimum possible station index for worker `i`; symmetrically the backward scan gives the maximum possible index for worker `i` given that the suffix is placed as late as possible. Hence for every assignment and every `i`, `j_{i+1} - j_i <= suf[i+1] - pre[i]`, bounding the maximum gap from above. The mixed assignment described above is valid and realizes `suf[i+1] - pre[i]` for that pair, so taking the maximum over all `i` gives exactly the optimum.

## Complexity

- **Time:** `O(n + m)` - `pre` only moves right and `j` only moves left, each inspecting a station index at most once.
- **Space:** `O(n)` for the `suf` array.

## Edge cases

- `n == 1`: there is no consecutive pair, the gap is `0`; both loops are skipped.
- `n == m`: all stations are used, the assignment is forced, and every gap is `1`.
- Repeated letters: the `while` loops skip non-matching stations, so runs like `"aa"` inside `"aaaa"` are handled.
- `"aa"` / `"aaaa"`: `pre[0] = 0`, `suf[1] = 3`, answer `3`.
- Stations longer than skills: the extra stations are simply skipped and the answer can exceed `1`.
- Stations before the first worker's earliest match are ignored by the forward scan.
