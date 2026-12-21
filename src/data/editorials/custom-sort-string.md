`order` lists unique lowercase letters in the relative order they must appear, and `s` is an arbitrary lowercase string. Permute `s` so that for every pair `x`, `y` where `x` comes before `y` in `order`, every `x` precedes every `y` in the result. Characters absent from `order` are unconstrained, and any valid permutation is accepted.

The naive reading suggests enforcing the pairs one at a time, repeatedly scanning `s` for each character of `order`. That is easy to get wrong when a character repeats, and it does unnecessary quadratic work. The reference takes a simpler route: assign each character a numeric rank and let the language's sort do the ordering.

## Approach

1. Build a map from character to its index in `order`. In the array-based references (`cpp`, `go`) this is a 26-slot table initialized to zero; in the others it is a hash map.
2. Stable-sort the characters of `s` using `rank.get(c, 0)` as the key.
3. Return the sorted string.

The only subtlety is the default rank for characters that never appear in `order`: every reference maps them to `0`. This is safe because those characters carry no constraints at all. They may sit anywhere relative to the ordered ones, and they may sit anywhere relative to each other, so giving them a tied key cannot invalidate the answer. Stability merely decides which of several valid outputs is produced.

```text
rank = {}
for i, c in order:
    rank[c] = i

stable_sort(s, key = c -> rank.get(c, 0))
return s
```

For any two characters `x`, `y` that both occur in `order` with `x` before `y` there, `rank[x] < rank[y]`, so the sort places every copy of `x` before every copy of `y` - the required property. Characters outside `order` are never mentioned by a constraint, so their placement, including ties at rank `0`, cannot break one. Every pair that matters is therefore respected, which means the output is one of the accepted permutations.

## Complexity

- **Time:** $O(m + n \log n)$ - building the rank map is $O(m)$ for $m = |order| \le 26$, and sorting $n = |s|$ characters costs $O(n \log n)$.
- **Space:** $O(m)$ for the rank map, plus whatever the sort itself uses. Since the alphabet is fixed at 26 letters, a counting sort would give $O(n + 26)$, but the reference uses the standard comparison sort and $n \le 200$ makes the difference irrelevant.

## Edge cases

- Characters of `s` absent from `order`: all share rank `0` and keep their relative input order under a stable sort; any placement is valid.
- Repeated characters in `s`: the sort keeps all copies, so multiplicity is preserved.
- Characters of `order` absent from `s`: they simply have no elements to order.
- All of `s` inside `order`: the result is `order` filtered to those characters.
- `s` of length one: returned unchanged.
- `order` of length one: every character of `s` is either that character or unconstrained.
