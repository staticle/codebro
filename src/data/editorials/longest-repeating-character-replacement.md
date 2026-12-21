Given `s` and `k`, we may change at most `k` characters to any other uppercase letter, and want the longest substring that can become all one letter. With $n$ up to $10^5$, enumerating substrings is hopeless. The naive trap is to try every substring and every target letter, recounting each time - $O(n^2 \cdot 26)$ or worse - or to binary search the answer and recount windows.

## The key observation

A window of length $W$ can be made uniform with at most $k$ changes iff $W - \text{maxFreq} \le k$, where `maxFreq` is the highest frequency of a single letter in the window: keep that letter, replace everything else. Validity is monotone in the window length for a fixed left end, so a sliding window works.

## Approach

Use a window that never shrinks. For each right end `r`:

- add `s[r]` to the counts and update `mx = max(mx, count[s[r]])`;
- if `r - l + 1 - mx > k`, remove `s[l]` from the counts and advance `l`.

Return `n - l`.

The unusual part is that `mx` is never decremented when the left end moves, so it may be stale - larger than the true maximum frequency of the current window. That is deliberate: the window is then allowed to stay invalid, but its length never decreases, and it always equals the best length seen so far.

```text
count = empty table
l = 0; mx = 0
for r from 0 to n - 1:
    count[s[r]] += 1
    mx = max(mx, count[s[r]])
    if r - l + 1 - mx > k:
        count[s[l]] -= 1
        l += 1
return n - l
```

Two facts justify it. First, whenever the check fires, the true maximum frequency is at most `mx`, so the window really needs more than `k` changes - shrinking loses nothing. Second, `mx` is the frequency of some letter in some earlier window of length at most the current length. If the current length is $L$ and $L - mx \le k$, that earlier window extends to length $L$ without lowering its maximum frequency, so a valid window of length $L$ exists. Conversely, if a valid window of length $L+1$ ended at `r`, its max frequency $f$ would satisfy $L+1-f \le k$ and $f \le mx$ (counts only ever shrink at the left), so the check would not have fired and the window would be longer than $L$ - contradiction. Hence the final length $n-l$ is exactly the answer.

## Complexity

- **Time:** $O(n)$ - each index enters and leaves the window at most once.
- **Space:** $O(1)$ - 26 counters.

## Edge cases

- `k >= n`: the whole string, answer $n$.
- `k = 0`: the longest run of equal letters.
- All characters equal: answer $n$.
- Single character: answer 1.
- The final window may be invalid; only its length is claimed, not its contents.
