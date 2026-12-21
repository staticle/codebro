Given `num`, count its digits that divide `num`. A digit that occurs twice is examined twice: `121` has two `1` digits, and both divide `121`, so the answer is `2`. The constraint says `num` has no zero digit, and $num \le 10^9$, so there are at most ten digits to inspect.

The naive traps are small but real: converting to a string and then back to an integer is unnecessary, counting unique digits gives the wrong answer for repeated digits, and mutating `num` while extracting digits destroys the value that each digit must divide. Keep the original number intact and walk a separate copy.

## Approach

Set `x = num` and repeatedly take `x % 10` as the next digit, then divide `x` by 10. For each extracted digit `d`, test `num % d == 0` against the original number and increment the answer when it holds. Stop when `x` becomes zero.

```text
ans = 0
x = num
while x > 0:
    d = x % 10
    if num % d == 0:
        ans += 1
    x = x // 10
return ans
```

After $t$ iterations, `x` equals $\lfloor num / 10^t \rfloor$, so the extracted digits are exactly the $t$ least significant digits, each visited once. The answer therefore counts every digit occurrence that divides the original `num`, with no digit counted more than once and no digit skipped. The loop terminates because integer division strictly decreases a positive `x`. The no-zero constraint guarantees that `num % d` is never a division by zero; if zeros were allowed, the test would need to skip them.

## Complexity

- **Time:** $O(\log_{10} num)$ - at most ten iterations under the constraints.
- **Space:** $O(1)$ - two integers and a counter.

## Edge cases

- A one-digit number: its only digit divides itself, so the answer is `1`.
- Repeated digits: each occurrence contributes separately, as in `121`.
- A digit that does not divide `num`, such as `2` in `121`, contributes nothing.
- All digits divide `num`, as in `1248`: the answer is the digit count, `4`.
- The largest allowed values still have at most ten digits, so the loop bound is tiny.
