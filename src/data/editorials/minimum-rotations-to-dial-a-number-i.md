Ten digits sit on a circular dial and the pointer starts at 0. Dialing `s` in order costs, for each digit, the circular distance from wherever the pointer currently is: `min(|cur - pre|, 10 - |cur - pre|)`, because 0 and 9 are adjacent and either direction is allowed. With `s.length == 10` the input is tiny, so the real question is whether moving greedily digit by digit is actually optimal.

The trap is to treat the rotation direction as a choice that could pay off later: rotating the long way to a digit might leave the pointer "closer" to the next one. It cannot. The pointer must stop on the digit being dialed - there is no way to overshoot and bank the extra rotations - so the legs between consecutive digits are independent, and each is a shortest path on a 10-cycle. BFS over pointer positions, or simulating one rotation at a time, reaches the same answer with more machinery.

## Approach

Keep the pointer position `pre`, initially 0. For each character of `s`, convert it to a digit `cur`, compute `diff = abs(cur - pre)`, add `min(diff, 10 - diff)` to the answer, and set `pre = cur`.

```text
ans = 0
pre = 0
for ch in s:
    cur = int(ch)
    diff = abs(cur - pre)
    ans += min(diff, 10 - diff)
    pre = cur
return ans
```

The invariant is that before each digit, `pre` is the pointer position after dialing the prefix and `ans` is the minimum cost of that prefix. On a 10-cycle the distance between `pre` and `cur` is exactly `min(diff, 10 - diff)`: one direction takes `diff` steps, the other `10 - diff`, and nothing is shorter than the shorter arc. Every route must visit the required digits in order, so the prefix optimum is the sum of independent leg minima, and the invariant is restored at each step.

## Complexity

- **Time:** $O(n)$ with $n = |s|$ - one pass, constant work per digit.
- **Space:** $O(1)$ - two integers.

## Edge cases

- Repeated digit: `diff = 0`, contributes nothing.
- Crossing 0/9: from 0 to 9 costs 1, not 9.
- First digit: the leg starts at 0, which the initialization handles.
- The loop does not depend on `s.length == 10`, so it would work for any length.
