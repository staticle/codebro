Alice starts from `"a"` and repeatedly appends a shifted copy of the current string - each letter replaced by its successor in the alphabet - forever; we want the `k`-th character, with `k <= 500`. The trap is to simulate the full string without noticing how fast it grows: after `t` operations the length is `2^t`, so anything that touches the whole string for `k = 500` is still only about a thousand characters, but the mental model matters for the large-`k` version of the game.

## The key observation

The operation doubles the string, and the appended half is the existing half shifted by one letter. So the character at position `p` (0-based) never changes once written; to know position `k-1` we only need the prefix of length `k`, i.e. `ceil(log2 k)` doublings - nine for `k = 500`. The whole process can be represented as an integer array of letter offsets from `'a'`, extended in place until it is long enough.

## Approach

Keep `word = [0]` (offset 0 is `'a'`). While its length is below `k`, append `(x + 1) % 26` for every current element `x`. Because the list comprehension in the Python reference is evaluated before `extend` applies it, the appended half is built from the old half only - the `% 26` handles the wrap from `'z'` to `'a'`. Return `chr(ord('a') + word[k-1])`.

```text
word = [0]
while len(word) < k:
    word.extend([(x + 1) % 26 for x in word])
return chr(ord('a') + word[k - 1])
```

The invariant is that after each iteration `word` equals the game string after that many operations: the base case is `"a"`, and if `word` is correct then the new string is `word` followed by each of its letters shifted by one, which is exactly what is appended. Since lengths double, the loop stops with `k <= len(word) < 2k`, and the character at `k-1` is final - later operations only append after it. The offset representation makes the shift a single modular addition, and `% 26` keeps the alphabet circular as the statement's `"zb" -> "zbac"` example requires.

## Complexity

- **Time:** `O(k)` - the total length built is less than `2k`, and each element is copied once.
- **Space:** `O(k)` for the array (the string itself would be `O(k)` too).

## Edge cases

- `k = 1`: the loop never runs, returns `"a"`.
- `k` a power of two, e.g. `k = 8`: position `7` is the last of the first half after three doublings, so it is `'a'` shifted three times - `"d"`.
- `k = 500`: nine doublings produce 512 characters, enough.
- Wrap-around: offsets are taken modulo 26, so a long enough string cycles the alphabet.
- The same doubling argument gives the closed form `'a' + popcount(k-1) % 26` for unbounded `k`, which is what the harder version of the game uses; here the explicit build is simpler and well within limits.
