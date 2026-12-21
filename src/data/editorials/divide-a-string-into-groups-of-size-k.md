We must chop `s` into consecutive groups of `k` characters, padding the final group with `fill` when fewer than `k` remain. The guarantees are friendly - lowercase letters, a single-character `fill` - so the whole job is a stride over indices. The naive traps are an off-by-one on the last chunk, padding even when the length divides evenly, and forgetting that only the last group may be short.

## Approach

Walk `i = 0, k, 2k, ...` while `i < len(s)`, slice `s[i : i + k]`, right-pad the slice to length `k` with `fill`, and collect it. The Python reference expresses exactly this as a list comprehension with `ljust`; the Java reference pre-pads the whole string once when needed and then slices fixed-size substrings; the JavaScript reference uses `padEnd`.

```text
ans = []
for i in 0, k, 2k, ... while i < len(s):
    group = s[i : i + k]
    while len(group) < k:
        group += fill
    ans.append(group)
return ans
```

The invariant is that after processing index `i`, the concatenation of the groups produced so far equals `s[0 : i]` exactly - each slice is taken from the next untouched stretch and nothing is dropped or reordered. Every non-final slice has exactly `k` characters by construction; the final slice may be shorter and is padded up to `k`, which is precisely the rule. Removing the padding from the last group and concatenating everything restores `s`, since padding only ever appends after the true characters.

## Complexity

- **Time:** $O(n)$ - each character lands in exactly one group and is copied a constant number of times.
- **Space:** $O(n)$ for the output groups.

## Edge cases

- `len(s)` divisible by `k`: every group is full and `fill` is never used.
- `k > len(s)`: a single group, the whole string padded.
- `k = 1`: one group per character, no padding.
- `fill` already occurs in `s`: no ambiguity - only the last group is ever padded.
- `len(s) % k == k - 1`: exactly one `fill` is appended.
