Count the substrings of `s` of length `k` that contain no repeated character. Rechecking each window from scratch is $O(nk)$, and with `k` up to $10^4$ that is wasteful. Two details matter: when `k` exceeds the string length the answer is `0`, and a character leaving the window must be fully removed from the counts, not just decremented into a stale zero entry.

## Approach

Maintain a frequency map for the current window:

1. If `len(s) < k`, return `0`.
2. Fill the map with the first `k` characters and count the window if the map has `k` distinct keys.
3. Slide the window one position at a time: add `s[i]`, remove `s[i-k]` (deleting the key when its count hits zero), and count the window again if the map still has `k` keys.
4. Return the total.

A window of `k` characters is valid exactly when its number of distinct characters is `k`: `k` positions holding `k` distinct values means no repeats, and any repeat lowers the distinct count.

```text
if len(s) < k: return 0
cnt = frequency map of s[0..k)
ans = 1 if len(cnt) == k else 0
for i in k..len(s)-1:
    cnt[s[i]] += 1
    cnt[s[i-k]] -= 1
    if cnt[s[i-k]] == 0: delete cnt[s[i-k]]
    ans += 1 if len(cnt) == k else 0
return ans
```

After each update, `cnt` holds exactly the multiplicities of the current length-`k` window, by induction: the initial fill is the first window, and each slide adds the entering character and removes the leaving one. Therefore `len(cnt) == k` holds exactly when all `k` characters are distinct, and the loop visits every length-`k` window exactly once, so every valid window is counted once and no invalid one is.

## Complexity

- **Time:** $O(n)$ - each character enters and leaves the map once, and map operations are constant on a 26-letter alphabet.
- **Space:** $O(1)$ - at most 26 keys, regardless of `k`.

## Edge cases

- `k > len(s)`: `0`.
- `k = 1`: every character is a valid window, answer `len(s)`.
- `k = len(s)`: one window, valid only if all characters differ.
- All characters equal: only windows of size 1 could be valid.
- A repeat exactly `k` apart: removing the leaving copy makes the next window valid again.
- All distinct: every window is valid, answer `len(s) - k + 1`.
