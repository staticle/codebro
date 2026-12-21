Count length-`n` strings over `a e i o u` where each vowel may only be followed by certain others: `a` only by `e`; `e` by `a` or `i`; `i` by anything but `i`; `o` by `i` or `u`; `u` only by `a`. With `n` up to $2 \cdot 10^4$, enumerating the $5^n$ strings is the naive trap, and plain recursion without memoization is no better. A subtle trap is assuming the rules are symmetric - `a` may be followed by `e`, but `e` may also be followed by `a` - so the allowed pairs must be read in the given direction.

## Approach

Track counts by last vowel. Let `f[a], f[e], f[i], f[o], f[u]` be the number of valid strings of the current length ending in each vowel; all are 1 for length 1. To append a vowel, sum the counts of the vowels allowed to precede it:

- new `a` from `e`, `i`, `u`
- new `e` from `a`, `i`
- new `i` from `e`, `o`
- new `o` from `i`
- new `u` from `i`, `o`

Repeat `n - 1` times, reducing modulo $10^9 + 7$, then sum the five counts.

```text
f = [1, 1, 1, 1, 1]        # a, e, i, o, u
repeat n - 1 times:
    g[a] = f[e] + f[i] + f[u]
    g[e] = f[a] + f[i]
    g[i] = f[e] + f[o]
    g[o] = f[i]
    g[u] = f[i] + f[o]
    f = g, each entry mod 1e9+7
return sum(f) mod 1e9+7
```

By induction on length: each valid string of length `L` ending in `w` is a unique valid string of length `L-1` ending in some allowed predecessor `v`, followed by `w`. Strings with different last vowels are disjoint, so `g[w] = sum f[v]` over predecessors counts each exactly once, and every term concatenated is legal by the transition rules. The base case `L = 1` has exactly one string per vowel. Summing the final states counts all valid strings.

## Complexity

- **Time:** `O(n)` - five constant-size transitions per extra position.
- **Space:** `O(1)` - two arrays of five counters.

## Edge cases

- `n = 1`: 5.
- `n = 2`: 10 - `i` has four successors, `e` and `o` two, `a` and `u` one.
- `i` never follows `i`: the formula for new `i` excludes `f[i]`.
- `o` is reachable only from `i`.
- Modulo: apply it at every step; the counts grow like $5^n$ and overflow fixed-width integers quickly.
- Large `n`: only two arrays are kept, so memory stays constant.
- The rules are directed: read them as "may be followed by", not as undirected adjacency.
