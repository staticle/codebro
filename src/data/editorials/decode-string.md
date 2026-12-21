The input encodes text as `k[encoded]`, where the bracket content repeats `k` times, and brackets can nest (`3[a2[c]]`). The k is a positive integer, possibly multi-digit, and the input is guaranteed well formed. The constraint that matters is nesting: the repetition factor applies to the fully decoded inner content, not to the raw text, so a single regex pass over innermost brackets or an unwary left-to-right expansion gets the order wrong. The naive trap is to decode greedily while scanning and forget the prefix that surrounded the bracket.

## Approach

One scan with two stacks - one for repeat counts, one for the string built so far at each level:

- Digits accumulate into `num` (`num = num * 10 + digit`) so multi-digit factors work.
- On `[`: push `num` and the current `res`, then reset both - a new nesting level starts empty.
- On `]`: pop the count and the prefix; the level's decoded text is `prefix + res * count`.
- On a letter: append it to `res`.

```text
counts = []; prefixes = []
num = 0; res = ""
for c in s:
    if c is a digit: num = num * 10 + int(c)
    elif c == '[':
        counts.push(num); prefixes.push(res)
        num = 0; res = ""
    elif c == ']':
        n = counts.pop(); pre = prefixes.pop()
        res = pre + res repeated n times
    else:
        res += c
return res
```

The invariant is that `res` is the decoded content of the innermost open bracket level (or the whole string when no bracket is open), while `prefixes` and `counts` hold the saved outer context, one entry per open bracket. Pushing on `[` starts a fresh level; popping on `]` repeats the completed level and reattaches it to its saved prefix, restoring the parent level. Because the input is well formed, every `]` matches the most recent `[`, so the stacks always pair correctly. After the last character no bracket remains open and `res` is the full decoding.

## Complexity

- **Time:** $O(L)$, proportional to the decoded output length $L$ - each character is appended once and each repetition writes its share of the output; the input itself is only $O(n)$.
- **Space:** $O(L + d)$ - the output plus one saved prefix per nesting level $d$.

## Edge cases

- `"3[a]2[bc]"`: `"aaabcbc"`.
- `"3[a2[c]]"`: `"accaccacc"` - the inner factor must be applied before the outer one.
- `"2[abc]3[cd]ef"`: plain text after the last bracket is appended normally.
- `"10[a]"`: multi-digit factor.
- `"abc"`: no brackets, returned unchanged.
- `"2[a3[b]]"`: nested repeats compose multiplicatively.
