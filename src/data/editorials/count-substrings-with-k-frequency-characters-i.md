Count substrings in which some character occurs at least `k` times. With `n <= 3000`, enumerating all `O(n^2)` substrings and recounting passes, but the reference solution is an `O(n)` sliding window - the same one that scales to the hard version. The trick is to count the qualifying substrings indirectly: fix the right end, and find the boundary where the window stops being "clean".

## The key observation

Before reading position `r`, the window `[l, r-1]` has every count below `k`. Adding `s[r]` can only push `s[r]`'s own count to `k` - nothing else changed. If that happens, slide `l` right until the count of `s[r]` drops below `k` again. Afterwards `[l, r]` has all counts below `k`, and every start in `[0, l-1]` yields a substring ending at `r` that contains at least `k` copies of `s[r]` - exactly the substrings we want.

## Approach

Keep 26 counters and the left pointer. For each right end, increment the count, shrink while the current character's count is `k` or more, then add `l` to the answer - `l` is precisely the number of starting positions "old enough" to have trapped `k` copies.

```text
cnt = [0] * 26
ans = 0
l = 0
for r in 0..n-1:
    c = s[r]
    cnt[c] += 1
    while cnt[c] >= k:
        cnt[s[l]] -= 1
        l += 1
    ans += l
return ans
```

The window invariant is that after handling `r`, every count in `[l, r]` is at most `k - 1`. It holds initially and is restored by the shrink loop, which only stops after removing the character that was over the limit. For a start `p < l`, the substring `[p, r]` contains position `l - 1` - the occurrence of `s[r]` removed last - so it has at least `k` copies of that character and is counted. For `p >= l`, no character reaches `k`. Each substring has a unique right end, so it is counted exactly once, and `l` adds all of them in one step.

## Complexity

- **Time:** `O(n)` - each index enters and leaves the window once.
- **Space:** `O(1)` - 26 counters.

## Edge cases

- `k = 1`: every non-empty substring qualifies, `n(n+1)/2`.
- No character repeats `k` times: `l` never moves and the answer is 0.
- A single-character string counts once for `k = 1` and zero for `k > 1`.
- A substring containing several over-represented characters is still counted once.
- `k > n` cannot happen under the constraints, but the code would return 0.
