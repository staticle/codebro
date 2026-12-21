A happy prefix is a non-empty proper prefix that is also a suffix. Given `s`, return the longest one, or `""` if none exists.

The naive trap is comparing `s[:l]` with `s[n-l:]` for each `l` from `n-1` down to 1: each comparison can cost $O(l)$, so adversarial inputs push it to $O(n^2)$ - too slow for $n = 10^5$.

## Approach

Use a polynomial rolling hash. Precompute prefix hashes `h[i+1] = h[i] * base + s[i]` and powers `p[i+1] = p[i] * base` with `base = 131`, in 64-bit unsigned arithmetic. Then scan lengths `l = n-1 .. 1`: the prefix hash is `h[l]`, the suffix hash is `h[n] - h[n-l] * p[l]`. Return `s[:l]` at the first equality, else `""`.

```text
p[0] = 1, h[0] = 0
for i in 0 .. n-1:
    p[i+1] = p[i] * base
    h[i+1] = h[i] * base + s[i]
for l in n-1 down to 1:
    if h[l] == h[n] - h[n-l] * p[l]:
        return s[:l]
return ""
```

`h[i]` is the polynomial hash of `s[:i]`. The suffix of length `l` is `s[n-l:]`, and its hash equals `h[n] - h[n-l] * base^l` by the standard prefix-difference identity. The equality therefore tests whether the length-`l` prefix and suffix are equal (up to hash collisions), and scanning downward returns the longest match; `l >= 1` keeps the prefix proper.

Two honest caveats. The hash is probabilistic: 64-bit overflow arithmetic makes collisions unlikely but not impossible. And the problem has a deterministic $O(n)$ alternative - the KMP failure function, whose last value `pi[n-1]` is exactly the longest happy prefix - which is worth knowing because some reference implementations simply compare substrings and rely on fast native string comparison.

## Complexity

- **Time:** $O(n)$ - one hashing pass, then at most `n` constant-time comparisons.
- **Space:** $O(n)$ for the hash and power arrays.

## Edge cases

- `"level"` -> `"l"`.
- `"ababab"` -> `"abab"` - prefix and suffix may overlap.
- `"abcd"` -> `""` - no proper prefix is a suffix.
- `"aaaa"` -> `"aaa"` - every shorter prefix matches; this is where naive comparison of long strings degenerates.
- `n = 1`: the loop does not run, returns `""`.
