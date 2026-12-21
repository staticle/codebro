Nested braces make this a small grammar: letters are literals, `{e1,e2,...}` is a union, and juxtaposition is concatenation of the sets (cartesian product). Return the sorted set of words, deduplicated. The trap is reusing the non-nesting parser from Brace Expansion: here a naive split on commas or braces breaks, and the same word can be produced by different branches (`{{a,b},{b,c}}`), so a set is mandatory. A full recursive-descent parser works but is more machinery than the problem needs.

## The key observation

The innermost group is self-contained: no brace opens or closes inside it, so its alternatives can be substituted one at a time without touching anything else. Expanding the first closing brace, then recursing on each substituted string, terminates with plain words and needs no parser state.

## Approach

1. Find the first `}` in the expression.
2. If there is none, no braces remain - the expression is one fully expanded word; add it to a set.
3. Otherwise, find the matching `{` by searching backwards from that `}`. Everything between them is an innermost group with no nested braces.
4. Split that content on commas (safe, since it contains no braces) and for each alternative `b`, recurse on `prefix + b + suffix`.
5. Return the set as a sorted list.

```text
dfs(exp):
    j = index of first '}' in exp
    if j == -1:
        words.add(exp)
        return
    i = last index of '{' before j
    a = exp[..i]; c = exp[j+1..]
    for b in exp[i+1..j] split by ',':
        dfs(a + b + c)

words = {}
dfs(expression)
return sorted(words)
```

The first `}` closes the most recent unmatched `{`, so the pair `(i, j)` is an innermost group. By the grammar, the language of `a + {b1,...,bk} + c` is exactly the union over `r` of the language of `a + br + c`; each recursive call applies that identity, and the number of brace pairs decreases by one, so the recursion terminates with words of the language. Conversely every generated word comes from choosing one alternative per group, so it belongs to the language. The set removes duplicates from different choices, and sorting produces the required order.

## Complexity

- **Time:** $O(N \cdot L)$ where $N$ is the number of words generated before deduplication and $L$ the expression length - each step copies a string. The output can be exponential in the number of groups, which is inherent.
- **Space:** $O(N \cdot L)$ for the set plus $O(L)$ recursion depth.

## Edge cases

- No braces: the expression itself is the only word.
- `{a,a}`: the set collapses duplicates.
- `{{a,b},{b,c}}`: nested unions, result `a, b, c`.
- `{a,b}{c,{d,e}}`: concatenation distributes over the union.
- A group with one alternative: `{a}` has the same language as `a`.
- Groups at the very start or end: empty prefix or suffix.
