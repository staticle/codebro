Two equal characters are close when their indices differ by at most `k` in the current string, and the rule repeatedly deletes the right character of the close pair with the smallest left index (ties broken by smallest right index), reindexing after every deletion. With `|s|` up to 5×10^5, simulating deletions on the live string is quadratic and the index bookkeeping is the trap.

## The key observation

A deleted character leaves no trace: only equal characters ever merge, and the distance between two survivors is always exactly their difference in output positions. So a character is deleted exactly when the most recent surviving occurrence of the same character is within `k` - the leftmost-pair rule always deletes the right member of such a pair, and the reindexing it performs never changes any survivor's position relative to the others.

## Approach

One left-to-right pass over `s`:

- Keep `ans`, the list of survivors, and `last[c]`, the index in `ans` of the most recent kept `c`.
- For each character `c`: if `c` is in `last` and `ans.length - last[c] <= k`, skip it; otherwise append it and set `last[c]` to its output index.
- Return the join of `ans`.

```text
last = empty map
ans = []
for c in s:
    cur = len(ans)
    if c in last and cur - last[c] <= k:
        continue
    ans.append(c)
    last[c] = cur
return join(ans)
```

The invariant is that after processing any prefix, `ans` is exactly the fully merged form of that prefix and `last[c]` is the index of the last survivor equal to `c`. When a new character arrives, its only possible merge partner among earlier characters is the nearest earlier equal survivor - the left member of the leftmost close pair it can form - and the rule deletes precisely the right members of those pairs, in an order that never resurrects a deleted character or shifts a survivor. So the pass makes the same keep-or-delete decision as the full simulation for every character. For `"yybyzybz"` with `k = 2`, deleting the second `y` brings the `y` at index 2 within `2` of the survivor at index 0, and both are dropped against it, yielding `"ybzybz"`.

## Complexity

- **Time:** `O(n)` - one pass, map lookup per character over 26 keys.
- **Space:** `O(n)` for the output list.

## Edge cases

- `k = 1`: only adjacent equal characters merge.
- All characters equal: each new character is within `k` of the last survivor, so only the first occurrence of each letter survives.
- Deletion-induced closeness: removing middle characters can bring later equal characters within `k` of an earlier survivor, as in the example.
- `n = 1`: nothing to merge, the string is returned unchanged.
- `k >= |s|`: every equal pair is close, so only the first occurrence of each letter survives.
