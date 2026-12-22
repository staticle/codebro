Start with bandwidth 1 plugin per minute. Each minute either download at the current speed or double the speed. Find the minimum minutes to have downloaded `n` plugins (overshooting is allowed). The trap is dynamic programming over "plugins downloaded so far" or trying every doubling schedule; the whole process collapses to "double `d` times, then download for the rest".

## The key observation

Any plan is a sequence of doublings followed by downloads - a download before a doubling could be swapped after it, where it is at least as fast. So with `d` doublings and `t - d` download minutes the plan fetches at most $(t-d) \cdot 2^d$ plugins. For fixed `t` this expression is maximized at $d = t-1$ (the ratio between consecutive values is $\frac{2(t-d-1)}{t-d} \ge 1$ exactly while $d \le t-2$), giving $2^{t-1}$. Hence `t` minutes suffice exactly when $2^{t-1} \ge n$, and the answer is $\lceil \log_2 n \rceil + 1$ (with `n = 1` giving 1).

## Approach

The reference just doubles a speed variable until it reaches `n`, counting minutes; the final download minute is implied by the initial `ans = 1`.

```text
speed = 1
ans = 1
while speed < n:
    speed <<= 1
    ans += 1
return ans
```

After the loop `speed = 2^ceil(log2 n) >= n` and `ans = 1 + ceil(log2 n)`: the doublings take `ans - 1` minutes and the last minute downloads at least `n` plugins. The lower bound above shows no plan can do it in fewer minutes, since even the best split of `t` minutes fetches at most $2^{t-1}$ plugins.

## Complexity

- **Time:** $O(\log n)$ - one iteration per doubling.
- **Space:** $O(1)$.

## Edge cases

- `n = 1`: no doubling, one minute, returns 1.
- Powers of two: `n = 8` returns 4 (three doublings and one download).
- Non-powers: `n = 5` returns 4; the extra capacity of the final download is wasted but allowed.
- `n = 10^5`: 18 minutes.
- Doubling past `n` is pointless but harmless; the loop stops as soon as `speed >= n`.
