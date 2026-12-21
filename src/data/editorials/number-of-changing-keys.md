A string `s` was typed on a keyboard. A key change happens whenever the pressed letter differs from the previous one, ignoring modifiers: `a` followed by `A` is still the same key. Count the changes. The naive trap is to compare characters exactly - that counts case toggles as key changes, which the statement explicitly excludes.

## The key observation

Shift and caps lock do not count, so two adjacent characters belong to the same key exactly when their lowercase forms are equal. The answer is simply the number of adjacent pairs that differ after lowercasing.

## Approach

Lowercase while scanning (or compare the lowercase forms of neighbours) and count mismatches.

```text
ans = 0
for i = 1 to len(s)-1:
    if lower(s[i]) != lower(s[i-1]):
        ans += 1
return ans
```

The Python reference writes this as `sum(a != b for a, b in pairwise(s.lower()))` - lowercase once, then compare consecutive pairs - while the Java and C++ versions lowercase each character on the fly. Both are the same single pass.

Correctness: each adjacent pair is independent - the key used at position `i` is just the lowercase letter - so summing one indicator per pair counts exactly the transitions between different keys. A pair contributes 1 precisely when the underlying keys differ, and modifiers never change the key, which is precisely what the lowercasing models.

## Complexity

- **Time:** $O(n)$ - one pass over the string.
- **Space:** $O(1)$ extra, or $O(n)$ for a lowercased copy.

## Edge cases

- Length 1: no adjacent pair, answer 0.
- `"aAa"`: the same key throughout, answer 0.
- `"aAbBcC"`: two real changes, `A -> b` and `B -> c`.
- All uppercase: same result as the lowercase version, only letter changes count.
- Alternating letters like `"abab"`: every adjacent pair changes, answer `n-1`.
- Inputs contain only English letters, so no other normalization is needed.
