Two arrays describe the same people: `names[i]` and `heights[i]` belong together, and every height is distinct. Return the names ordered from tallest to shortest. With $n \le 1000$ even a quadratic shuffle would pass, but the clean solution is a single sort. The trap is sorting `names` alone, or sorting heights and then recovering each name with `index()` - the latter breaks as soon as two people share a name, which the second example (`"Bob"` appears twice) allows.

## Approach

Keep the pairing explicit by sorting indices rather than values: build $[0, 1, \ldots, n-1]$, order it by `heights` descending, then emit `names` in that order. Because the index travels with both arrays, duplicate names are harmless - each index still points at the right person.

```text
idx = [0, 1, ..., n - 1]
sort idx so that heights[idx[0]] > heights[idx[1]] > ...
ans = []
for i in idx:
    ans.append(names[i])
return ans
```

Distinct heights make the ordering a strict total order, so the sorted index list is the unique ranking of people from tallest to shortest. Since `names[i]` and `heights[i]` describe the same person for every `i`, mapping the ranking through `names` produces exactly the required output. No tie-breaking rule is needed because equal heights never occur.

## Complexity

- **Time:** $O(n \log n)$ - a comparison sort of $n$ indices.
- **Space:** $O(n)$ - the index array and the output.

## Edge cases

- `n = 1`: the single name is returned.
- Duplicate names with different heights: indices keep the pairing, e.g. `names = ["Alice","Bob","Bob"]` with heights `[155,185,150]` returns `["Bob","Alice","Bob"]`.
- Already in descending order: unchanged.
- Ascending order: fully reversed.
- All heights distinct (guaranteed): no stability concerns and no ties to break.
- Stability is irrelevant: the ranking is unique, so any correct sort gives the same output.
