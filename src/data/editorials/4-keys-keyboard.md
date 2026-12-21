With at most `n` presses of A, Ctrl-A, Ctrl-C and Ctrl-V, maximize the number of A's on screen. Every extra A press adds one, but a select-copy-paste block multiplies what is already there, and the best trade-off depends on how many pastes the block gets - so a greedy "always paste" or a search over key sequences is the trap. A small dynamic program over the number of presses resolves it exactly.

## Approach

Let `dp[i]` be the maximum number of A's obtainable with at most `i` presses. Pressing A only gives `i`, so initialize `dp[i] = i`. For a final block that starts after `j-1` presses: press `j` is Ctrl-A, `j+1` is Ctrl-C, and the remaining `i-j-1` presses are Ctrl-V. The screen before the block held at most `dp[j-1]` A's, the buffer holds that many, and after one paste the screen doubles, then grows by one buffer per paste - a final count of `dp[j-1] * (i-j)`. Try every `j` from 2 to `i-2` (a block needs at least select, copy and one paste) and take the maximum.

```text
dp[i] = i for i = 0..n
for i = 3 .. n:
    for j = 2 .. i-2:
        dp[i] = max(dp[i], dp[j-1] * (i - j))
return dp[n]
```

Why is it enough to look at the last block? Take an optimal sequence for `i` presses. If it never presses Ctrl-A, it is `i` A presses, covered by the initialization. Otherwise let `j` be the position of its last Ctrl-A. After it, Ctrl-C is needed for pastes to help, any A press is dominated by a paste, and a second Ctrl-A just resets the buffer to a screen no larger than what pasting would give; so the suffix is one copy followed by pastes, worth at most `dp[j-1] * (i-j)`. The prefix is bounded by `dp[j-1]` by definition, and the recurrence maximizes over all `j`. Every recurrence term is also realizable, so `dp` is exact. Induction on `i` proves it.

## Complexity

- **Time:** `O(n^2)` - two nested loops over the press count.
- **Space:** `O(n)` - one table entry per press count.

## Edge cases

- `n <= 6`: all A's is optimal (for instance `n = 6` gives 6).
- `n = 7`: 9, via three A's, select, copy, paste, paste.
- Fewer than 3 presses can never complete a block, so the inner loop is empty for small `i`.
- "At most `n` presses": unused presses never hurt, and `dp` is nondecreasing because raising `i` by one raises every multiplier `i-j` by one.
- The multiplier `i-j` is at least 2, so every block considered actually improves on doing nothing.
