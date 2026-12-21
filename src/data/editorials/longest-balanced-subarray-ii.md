Same definition as the easy version - count distinct even and distinct odd values in the subarray - but now `n <= 10^5`, so the `O(n^2)` sweep over all starts is too slow. The trap is any sliding window: distinct counts do not shrink monotonically as the left border moves, so there is no safe shrink rule. Tracking first occurrences with a hash map also fails: a repeated value must cancel its old contribution, not add a second.

## The key observation

Let a value contribute `+1` if odd, `-1` if even. The balance of a window is the sum of contributions of the values it contains, and a value is contained exactly when its last occurrence is at or after the window's left border. So if `tree[q]` is the sum of contributions of all values whose last occurrence is at or before `q`, the window `(pos..i]` is balanced exactly when `tree[pos]` equals the total contribution `tree[i]`. The longest balanced subarray ending at `i` is then `i` minus the smallest such `pos`.

## Approach

Maintain `tree[0..n]` in a lazy segment tree supporting range add and a descent for the leftmost position holding a given value. Sweep the array keeping `last[x]`, the most recent position of each value, and `now`, the running total.

1. For element `x` at position `i` with contribution `det`: if `x` occurred before at `last[x]`, remove its old standing with a `-det` add over `[last[x], n]`, then re-add `+det` over `[i, n]`; net effect is `-det` over `[last[x], i-1]` and nothing beyond. If `x` is new, just add `+det` over `[i, n]`.
2. Update `now` by `det` only when `x` is new; a repeat changes the total by zero.
3. Descend the tree for the leftmost position whose value equals `now`, and update the answer with `i - pos`.

```text
build tree over positions 0..n, all values 0
last = {}
now = ans = 0
for i, x in nums (1-indexed):
    det = +1 if x odd else -1
    if x in last:
        add(-det, range [last[x], n])
        now -= det
    last[x] = i
    add(+det, range [i, n])
    now += det
    pos = leftmost position with tree value == now
    ans = max(ans, i - pos)
return ans
```

Invariant: after processing position `i`, `tree[q]` equals the sum of contributions of values whose last occurrence is so far at or before `q`. The two range adds preserve this: a repeat moves the value's last occurrence from `last[x]` to `i`, so it stops counting for `q` in `[last[x], i-1]` and counts again for `q >= i`. Since `now = tree[i]`, the query target always exists. Adjacent tree values differ by at most `1` - position `q+1` holds one value - so any node whose `[min, max]` range contains the target holds it somewhere, and preferring the left child finds the leftmost position. Balance of `(pos..i]` is `tree[i] - tree[pos]`, so `tree[pos] == now` marks exactly the balanced windows, and the leftmost one gives the longest.

## Complexity

- **Time:** `O(n log n)` - two range adds and one descent per element.
- **Space:** `O(n)` - the segment tree and the last-occurrence map.

## Edge cases

- No balanced subarray exists, e.g. all values even: answer `0`.
- Whole array balanced: `tree[0] == now`, so `pos = 0` and the answer is `n`.
- A value reappearing many times: each repeat cancels its own old contribution only.
- Odd and even values interleaved so `now` oscillates: the descent does not care about sign.
- Tree values stay within `[-n, n]`, so 32-bit ints suffice.
