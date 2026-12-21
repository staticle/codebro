You must give your sister exactly `k` consecutive candies and keep the rest; return the maximum number of distinct flavors you can keep. With `n` up to `10^5`, the naive trap is testing every one of the `n - k + 1` windows and recounting the flavors outside it from scratch, which is `O(n^2)`. Since consecutive windows differ by only two candies, a sliding frequency map of the kept candies does the whole scan in one pass.

## The key observation

The candies you keep are exactly the complement of a length-`k` window. When the shared window slides one position to the right, one candy leaves it (returning to you) and one candy enters it (leaving you). So the kept multiset changes by exactly two updates per step, and its number of distinct flavors can be maintained incrementally.

## Approach

1. Count the flavors of `candies[k:]` - what you keep when your sister takes the first window `[0, k-1]` - in a frequency map.
2. Start `ans` at the map's number of distinct flavors.
3. For each `i` from `k` to `n-1`, slide the window to `[i-k+1, i]`: increment the count of `candies[i-k]` (it leaves the window) and decrement the count of `candies[i]` (it enters). Delete an entry when its count reaches zero so the map size stays the distinct count.
4. Update `ans` with the map size and return it.

```text
cnt = frequencies of candies[k:]
ans = len(cnt)
for i in k .. n-1:
    cnt[candies[i - k]] += 1
    cnt[candies[i]] -= 1
    if cnt[candies[i]] == 0:
        delete cnt[candies[i]]
    ans = max(ans, len(cnt))
return ans
```

The invariant is that at the top of iteration `i`, `cnt` holds exactly the multiset of candies outside the window `[i-k, i-1]`. It holds initially because the window is `[0, k-1]`. Each iteration moves the window by one: the candy at `i-k` is added back and the candy at `i` is removed, so the invariant is restored. Deleting zero-count entries keeps `len(cnt)` equal to the number of distinct kept flavors, and `ans` is therefore the maximum over every possible window. The two degenerate windows are covered too: for `k = 0` the window is empty, and for `k = n` it is the whole array.

## Complexity

- **Time:** `O(n)` - each candy is inserted into and removed from the map at most once, plus `O(n)` to build the initial map.
- **Space:** `O(n)` - the frequency map holds at most the number of distinct flavors.

## Edge cases

- `k = 0`: your sister takes nothing; the answer is the total number of distinct flavors.
- `k = n`: you keep nothing; the answer is `0`.
- Empty `candies` with `k = 0`: returns `0`.
- All candies the same flavor: `1` unless `k = n`.
- Duplicate flavors still matter: a flavor stays in the map as long as one copy remains outside the window.
- Flavor values up to `10^5` are just map keys; nothing depends on them being contiguous.
