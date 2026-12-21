Given a lowercase string, pick any non-empty substring and replace each of its letters by the preceding alphabet letter (`b` becomes `a`, and `a` wraps to `z`), then return the lexicographically smallest result. The string can be 300000 characters long, so trying every substring is out of reach. The naive traps are decrementing the whole string and forgetting that the operation is mandatory: when the string is all `a`s, something must still be changed.

## The key observation

Decrementing a letter that is not `a` makes the string smaller, while decrementing an `a` turns it into `z` and makes the string larger. So an optimal substring never contains an `a` - it is a maximal run of non-`a` letters - and it should be the first such run: improving an earlier position beats improving any later one.

## Approach

Skip the leading `a`s to index `i`. If `i` reaches the end, every character is `a`, and the best mandatory move is to change the last character to `z` (it keeps the longest possible prefix intact). Otherwise find `j`, the next `a` (or the end), and decrement every character in `s[i..j-1]`, leaving the rest untouched.

```text
smallestString(s):
    n = len(s)
    i = 0
    while i < n and s[i] == 'a': i += 1
    if i == n:
        return s[0..n-2] + 'z'
    j = i
    while j < n and s[j] != 'a': j += 1
    return s[0..i-1] + decrement(s[i..j-1]) + s[j..n-1]
```

The prefix before `i` consists of `a`s and stays unchanged. Inside the chosen run every character strictly decreases, and the suffix starts at an `a` and is untouched. Any other substring either starts before `i` and turns an `a` into `z` (worse at that position), starts after `i` and leaves `s[i]` at its original value while the chosen result lowers it, or is a shorter piece of the same run, in which case the chosen result lowers one more character and is smaller. Extending past `j` includes an `a` and is worse again, so the first maximal run is optimal. In the all-`a` case every operation writes a `z` somewhere; the later that position, the longer the shared prefix of `a`s, so the last character is best.

## Complexity

- **Time:** $O(n)$ - each character is examined and rewritten at most once.
- **Space:** $O(n)$ for the returned string ($O(1)$ extra if the input is mutated in place).

## Edge cases

- `s = "aa"`: the operation is mandatory, giving `"az"`.
- `s = "a"`: `"z"`.
- `s = "b"`: `"a"`.
- No `a` at all: the entire string is decremented.
- Leading `a`s are preserved, e.g. `"aab"` becomes `"aaa"`.
- Several runs: only the first is changed, e.g. `"cbabc"` becomes `"baabc"`.
- A run ending at the last character: `j` is the string length.
