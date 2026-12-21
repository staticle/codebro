Given a string `s` of length up to 100 and an integer `k`, count the cyclic rotations - one for each prefix length `0..n-1` - whose score, the number of indices where adjacent characters are equal, equals exactly `k`. Rebuilding every rotation and rescoring it is `O(n^2)`, tolerable at `n <= 100` but unnecessary: the score changes by only two adjacency tests when the cut point moves one position, which is what the reference exploits. The trap is forgetting the seam pair created when the wrap joins the string's ends.

## The key observation

Rotating by a prefix of length `p` produces `s[p..] + s[..p-1]`. Compared with the original adjacent pairs, the rotation drops exactly the pair straddling the cut, `(s[p-1], s[p])`, and gains exactly one wrap seam. Moving the cut by one step therefore changes the score through two comparisons, both expressible with modular indices.

## Approach

Score the original string once, count it if it matches `k`, then walk `i` from `n` to `2n - 2`. Each iteration corresponds to one cut `p = i - n + 1` and updates the running score with two modular comparisons before testing it against `k`.

```text
n = len(s)
score = count of t in 0..n-2 with s[t] == s[t+1]
ans = (score == k)
for i from n to 2n - 2:
    score += (s[i % n] == s[(i - 1) % n])
    score -= (s[i % n] == s[(i + 1) % n])
    ans += (score == k)
return ans
```

The invariant is that before iteration `i`, `score` holds the score of the rotation with prefix length `p = i - n` (starting at `p = 0`, the untouched string). For `p >= 2` the added term is the pair `(s[p-2], s[p-1])`, the pair that becomes the seam once the cut passes it, and the subtracted term is `(s[p-1], s[p])`, the pair the new cut splits; telescoping these differences from the initial score reproduces `score(p) = score0 - [s[p-1] == s[p]] + seam(p)`, the exact pair count of `s[p..] + s[..p-1]`. For `p = 1` the modular indices turn the added term into `(s[n-1], s[0])`, the correct end-to-start seam, so one formula covers every cut. The loop visits `p = 1..n-1` and the initial count covers `p = 0`, so all `n` rotations are tested exactly once.

## Complexity

- **Time:** `O(n)` - one pass with constant work per rotation.
- **Space:** `O(1)` beyond the input.

## Edge cases

- `k = 0` and `k = n - 1` are both valid targets; `k` beyond `n - 1` simply yields 0.
- Rotations are counted by cut position, not by distinct string: `"aa"` with `k = 1` gives 2 because both cuts produce `"aa"`.
- An all-equal string scores `n - 1` on every rotation, so only `k = n - 1` can match.
- `n = 2`: the seam wraps through the modular index and the update still applies.
- The untouched rotation (moving an empty prefix) is counted exactly once, in the initial test.