We join the words one at a time, each time choosing to append or prepend the next word to the accumulated string, and a join deletes one character when the touching ends are equal. With up to 1000 words there are $2^{n-1}$ join orders and the accumulated string can be tens of thousands of characters long, so simulating every order is hopeless. The constraint that saves us is that the join never looks past the two ends of the accumulated string.

## The key observation

The interior of the accumulated string is sealed: no future join can touch it, because joins only ever attach at the front or the back. What matters for every remaining decision is therefore just the first character, the last character, and the current length. So the state is `(i, a, b)` - the next word index and the two end characters - with only $26 \times 26 \times n$ states.

## Approach

Memoize `dfs(i, a, b)`, the minimum extra length that `words[i..]` contributes to a current string whose ends are `a` and `b`. For the word `s = words[i]` there are exactly two choices:

- Append `s`: the new ends are `(a, s[last])`, and one character is saved iff `s[0] == b`.
- Prepend `s`: the new ends are `(s[0], b)`, and one character is saved iff `s[last] == a`.

Take the cheaper branch and add `len(s)`. The base case `i == n` contributes nothing. The answer starts from the first word, which is never joined against anything.

```text
dfs(i, a, b):
    if i == n:
        return 0
    s = words[i]
    append  = dfs(i + 1, a, s[last]) - (s[0] == b ? 1 : 0)
    prepend = dfs(i + 1, s[0], b) - (s[last] == a ? 1 : 0)
    return len(s) + min(append, prepend)

return len(words[0]) + dfs(1, words[0][0], words[0][last])
```

The invariant is that `dfs(i, a, b)` is the exact minimum over all join orders of the remaining words, for any accumulated string with ends `a`, `b` - the interior is irrelevant by the key observation. It holds by induction on `n - i`: each order begins with appending or prepending `words[i]`, the deletion is determined precisely by the touching ends, and the recursive call covers the rest optimally. Taking the minimum over the two branches therefore covers every order.

## Complexity

- **Time:** `O(n * 26^2)` states, each `O(1)` work - `O(n)` up to the alphabet constant.
- **Space:** `O(n * 26^2)` for the memo table plus `O(n)` recursion depth.

## Edge cases

- One word: no joins, the answer is its length.
- One-character words: first and last are the same character, so either branch may delete.
- A word can both append with a match and prepend with a match; the minimum decides.
- The first word's ends seed the state; its interior never matters later.
- Long words only affect the added length, not the state size, which is the point of the memoization.
