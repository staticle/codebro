Count substrings in which every distinct letter appears exactly `count` times. With `s` up to $3 \times 10^4$, checking all substrings and recounting letters is too slow. The naive traps are requiring all 26 letters, or forgetting that letters absent from the substring must not appear at all. The observation that makes it fast is that a valid substring's length is forced by its number of distinct letters.

## The key observation

If a valid substring contains `i` distinct letters, each appears `count` times, so its length is exactly `i * count`. There are only 26 possible values of `i`. So for each `i` with `i * count <= n`, slide a window of fixed length `k = i * count` and ask whether exactly `i` letters have frequency `count` inside it. A sum argument finishes the check: if `i` letters each have `count` occurrences, together they account for all `k` characters, so every other letter has frequency 0.

## Approach

Maintain `cnt[26]` for the current window and `t`, the number of letters whose count is exactly `count`. On adding a letter, `t` grows if its count becomes `count` and shrinks if it becomes `count + 1`. On removing the window's left letter, `t` grows if its count falls back to `count` and shrinks if it drops from `count` to `count - 1`. The window is valid exactly when `t == i`.

```text
ans = 0
for i in 1 .. 26:
    k = i * count
    if k > n: break
    cnt = [0] * 26
    t = 0
    for j in 0 .. n - 1:
        c = s[j]
        cnt[c] += 1
        t += (cnt[c] == count)
        t -= (cnt[c] == count + 1)
        if j >= k:
            d = s[j - k]
            cnt[d] -= 1
            t += (cnt[d] == count)
            t -= (cnt[d] == count - 1)
        if t == i:
            ans += 1
return ans
```

For fixed `i`, after the removal step the window is exactly `s[j-k+1..j]`, of length `k`. The `t` updates are exact: a letter joins the "count" set precisely on the transitions `count-1 -> count` and leaves on `count -> count+1`, symmetrically on removal, so `t` is the number of letters with frequency exactly `count`. If `t == i`, those `i` letters use `i * count = k` characters - the whole window - so no other letter occurs and the window is valid. Conversely every valid substring has some `i` distinct letters and length `i * count`, so it is one of these windows and is counted exactly once, in iteration `i`. The `t == i` test can never fire before the window is full, because it already needs `k` characters.

## Complexity

- **Time:** `O(min(26, n/count) * n)` - at most 26 passes, so `O(n)` for a fixed alphabet.
- **Space:** `O(26)` for the counters.

## Edge cases

- `count > n`: the first `k` already exceeds `n`, answer 0.
- `count == 1`: valid windows are those where every distinct letter appears exactly once.
- All letters equal, e.g. `"aaa"` with `count = 3`: exactly one valid substring.
- A letter overshooting to `count + 1` silently disqualifies the window - the `t` bookkeeping handles it.
- Overlapping windows are all checked; different `i` count disjoint sets of substrings, since the number of distinct letters differs.
- A window length exactly `n`: still checked once, at `j = n - 1`.
