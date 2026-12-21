The input encodes a list of words: plain letters are mandatory, and a brace group `{a,b,c}` offers alternatives. There is no nesting, so the string is an ordered sequence of independent choice points and the answer is every combination, sorted. The tempting shortcut is to split the whole string on commas and braces, but a comma only separates alternatives inside its own group, and plain runs outside braces must stay in order. Forgetting the final sort, or treating `{a}` as a literal instead of a one-option group, are the other easy mistakes.

## Approach

Parse the string left to right into a list of groups, where each group is the list of options at that position:

1. If the remaining string starts with `{`, find the first `}`. The text between them is an innermost group (no nesting), so split it on commas and append that list as the next group; continue after the `}`.
2. Otherwise, take everything up to the next `{` or the end of the string. In a valid input no comma appears outside braces, so this run is a single literal option; append it as a one-element group and continue from the `{`.
3. When the string is exhausted, run a depth-first search over the groups: at depth `i`, append each option of group `i` to the current word and recurse. At depth equal to the number of groups, record the word.
4. Sort the recorded words lexicographically.

```text
items = []
parse(rest):
    if rest is empty: return
    if rest[0] == '{':
        j = index of first '}' in rest
        items.append(rest[1..j] split by ',')
        parse(rest[j+1..])
    else:
        j = index of next '{' in rest, or len(rest)
        items.append(rest[..j] split by ',')
        parse(rest[j..])

ans = []
dfs(i, word):
    if i == len(items): ans.append(word); return
    for option in items[i]:
        dfs(i + 1, word + option)
dfs(0, "")
return sort(ans)
```

Parsing preserves order and cuts only at real group boundaries, so `items[i]` is exactly the set of choices for position `i`. The DFS picks one option per position, which is precisely the cartesian product defining the word list; because options inside a group are distinct and positions are ordered, every word is generated once. Sorting then matches the required lexicographic output.

## Complexity

- **Time:** parsing is $O(|s|)$; generating the $N$ words costs $O(N \cdot |s|)$ for the string concatenations, and sorting them $O(N \log N \cdot |s|)$ in the worst case of long common prefixes.
- **Space:** $O(N \cdot |s|)$ for the output, plus $O(|s|)$ for the parser and groups.

## Edge cases

- No braces: the string itself is the only word.
- `{a}`: a one-option group, same result as `a`.
- Groups at the start or end: parsed like any other position.
- Options inside a group may be unsorted; the final sort fixes the order.
- Several adjacent groups multiply: `{a,b}{c,d}` gives four words.
