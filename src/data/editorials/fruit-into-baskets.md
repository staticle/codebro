Pick a contiguous run of trees starting anywhere, using at most two fruit types, and maximize its length. This is the longest subarray with at most two distinct values. Checking every subarray is $O(n^2)$, too slow for $n = 10^5$; the useful structure is that the property survives shrinking, so a sliding window can be maintained in one pass.

## The key observation

If a window has at most two distinct types, every window inside it does too. So as the right end advances, the best left end never moves backwards: when a third type enters, we only need to drop trees from the left until one type disappears.

## Approach

- Keep a frequency map `cnt` of the window `[j, i]` and an answer.
- Extend `i` over `fruits`, incrementing `cnt[fruits[i]]`.
- While `cnt` holds more than two keys, decrement `cnt[fruits[j]]`, delete the key when it hits zero, and advance `j`.
- Update the answer with `i - j + 1`.

```text
cnt = {}
ans = 0
j = 0
for i, x in enumerate(fruits):
    cnt[x] += 1
    while |cnt| > 2:
        y = fruits[j]
        cnt[y] -= 1
        if cnt[y] == 0: cnt.remove(y)
        j += 1
    ans = max(ans, i - j + 1)
return ans
```

After the inner loop, `[j, i]` is valid. It is also the longest valid window ending at `i`: the last time `j` advanced past some index, the window starting there had three types, and any earlier start still contains that invalid prefix, since extending a window can only add types. The left boundary is therefore non-decreasing across iterations, each index enters and leaves the window at most once, and the maximum over all right ends is the global answer.

## Complexity

- **Time:** `O(n)` - `i` and `j` each move forward at most `n` times.
- **Space:** `O(1)` - the map never holds more than three entries.

## Edge cases

- A single tree: the window is `[0,0]`, answer `1`.
- One or two types only: the whole array is the window.
- Alternating types like `[1,2,1,2,...]`: still two types, so the whole array.
- `[0,1,2,2]`: the best is `[1,2,2]`, length `3` - the left tree must be dropped.
- Zero is a valid fruit type, so the map must not treat it specially.
