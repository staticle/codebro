The string `croakOfFrogs` is several frogs' `"croak"`s interleaved. Each frog must emit `c`, `r`, `o`, `a`, `k` in order, and a frog is free again only after finishing its `k`. Return the minimum number of frogs that could have produced the string, or `-1` if it is not a valid interleaving.

The naive trap is to assume the answer is the number of `c`s, or to search for complete `"croak"` subsequences one at a time. Frogs are reusable: `"croakcroak"` needs one frog, not two. What matters is how many croaks are in flight at once.

## Approach

Track each letter's stage $0..4$ and the number of frogs currently mid-croak:

1. If the length is not a multiple of five, return `-1` immediately.
2. `waiting[i]` counts open croaks whose latest letter is stage `i`, so they are waiting for stage `i+1`.
3. On a `c` (stage 0) a new croak must begin - no existing frog can emit `c` - so increment `active` and update the peak `ans`.
4. On any later letter, there must be a frog waiting at the previous stage; if `waiting[i-1] == 0` the string is invalid. Otherwise consume one waiter. On `k` (stage 4) that frog finishes and `active` drops by one.
5. At the end, any still-active croak is unfinished, so return `-1` if `active > 0`; otherwise `ans`.

```text
if len(s) % 5 != 0: return -1
waiting = [0, 0, 0, 0, 0]
active = 0, ans = 0
for ch in s:
    i = stage of ch in "croak"
    waiting[i] += 1
    if i == 0:
        active += 1
        ans = max(ans, active)
    else:
        if waiting[i - 1] == 0: return -1
        waiting[i - 1] -= 1
        if i == 4: active -= 1
return -1 if active > 0 else ans
```

Every `c` genuinely starts a new croak, and any waiter at the previous stage is interchangeable, so consuming one arbitrarily never hurts. After a prefix, `active` equals the number of `c`s minus `k`s seen so far - the unfinished croaks - so its maximum is a lower bound on any valid assignment, and this greedy reaches exactly that bound. The predecessor check guarantees every letter continues some croak, and `active == 0` at the end guarantees none is left open; together with the length multiple of five these conditions mean the string decomposes into complete `"croak"`s. Invalid strings fail one of them.

## Complexity

- **Time:** $O(n)$ - one pass over the string with $O(1)$ work per character.
- **Space:** $O(1)$ - a five-slot counter plus a few scalars.

## Edge cases

- Length not divisible by five: rejected up front, e.g. `"cro"`.
- `"croakcroak"`: one frog, `ans = 1` because `active` returns to zero between croaks.
- `"crcoakroak"`: two frogs overlap, `ans = 2`.
- `"croakcrook"`: the second `o` arrives with no open `r`-to-`o` waiter, returns `-1`.
- A letter out of order at the very start, like `"rc..."`: no waiter at stage 0, returns `-1`.
- A string where all letters are legal but croaks never finish, e.g. `"croa"`: `active > 0`, returns `-1`.
