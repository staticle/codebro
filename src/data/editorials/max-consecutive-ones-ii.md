A binary array of up to $10^5$ elements; at most one `0` may be flipped, and the goal is the longest run of `1`s afterwards. Trying every zero and rescanning both sides is quadratic, and a plain run counter misses runs that span a flipped zero.

## The key observation

Any achievable run is a contiguous window containing at most one `0` (the flipped one, or none), and every window with at most one `0` can be turned into all ones. So the answer is the longest window with at most one zero. The reference solution uses a sliding window with a zero counter and never lets the window length shrink, which is enough to track the maximum.

## Approach

- `l = 0` is the left edge, `zeros` counts zeros in `[l..i]`.
- For each `x`, add one to `zeros` when `x == 0`.
- If `zeros > 1`, remove `nums[l]` from the count if it is a zero and advance `l` by one.
- At the end return `len(nums) - l`, the final window length.

```text
l = 0
zeros = 0
for x in nums:
    if x == 0: zeros += 1
    if zeros > 1:
        if nums[l] == 0: zeros -= 1
        l += 1
return len(nums) - l
```

Let `W` be the window length and `best` the longest valid window seen so far. After the first element both are 1, since a single element has at most one zero. When the new window has at most one zero, it is valid with length `W+1`, and no valid window can be longer than `best+1`, so `W` becomes the new best. When it has two zeros, no valid window ending at the new element can contain both, so it has length at most `W`, and the previous best `W` is retained by dropping one element from the left. Thus `W = best` after every step, and the final `n - l` is the answer. The window contents may temporarily hold two zeros after a slide, but only its length is used, and that length was already achieved by a valid window.

## Complexity

- **Time:** `O(n)` - one pass, each element enters and leaves the window at most once.
- **Space:** `O(1)` - two indices and a counter.

## Edge cases

- All ones: `l` stays 0 and the answer is `n`.
- All zeros: the answer is 1, since one flip creates a single one.
- A single element: the answer is 1.
- `[1,0,1,1,0]`: 4.
- `[1,0,1,1,0,1]`: 4.
- The streaming follow-up keeps only the last two zero positions: after a second zero, the best window ending at the current position starts after the older one, so `O(1)` memory suffices.
