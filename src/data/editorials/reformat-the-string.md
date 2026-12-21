Permute an alphanumeric string so that letters and digits alternate - no two letters adjacent and no two digits adjacent - or return the empty string when that is impossible. The length is at most 500.

The naive trap is a local greedy: scan and swap whenever two equal types touch. That can paint itself into a corner even when a valid arrangement exists. Another trap is checking only the parity of the length rather than the actual counts of each type, or building the alternation starting with a letter when digits are the majority.

## Approach

Partition the string into letters `a` and digits `b`. If their sizes differ by more than one, no alternating arrangement exists. Otherwise make `a` the longer list (swap the roles if letters are fewer), then interleave: one element of `a`, one of `b`, and append the extra element of `a` at the end if it is longer.

```text
a = [letters of s]
b = [digits of s]
if abs(len(a) - len(b)) > 1:
    return ""
if len(a) < len(b):
    swap(a, b)
ans = []
for i in 0 .. len(b)-1:
    ans.append(a[i])
    ans.append(b[i])
if len(a) > len(b):
    ans.append(a[-1])
return join(ans)
```

In an alternating string of length $n$, the counts of the two types differ by at most 1 - the necessary condition - and when one type is more numerous it must occupy both the first and last positions. The construction satisfies both: it starts (and ends, if unbalanced) with the majority type, and every pair of adjacent characters alternates by construction. When the counts are equal either starting type works and the code starts with letters. Every input character is used exactly once.

## Complexity

- Time: $O(n)$ - one partition pass and one interleave pass.
- Space: $O(n)$ for the two lists and the result.

## Edge cases

- All letters, like `"leetcode"` - `""`.
- All digits, like `"1229857369"` - `""`.
- One character - returned unchanged; counts differ by one.
- Two letters and three digits - must start and end with a digit.
- Equal counts, like `"a0b1c2"` - any valid interleaving is accepted.
- Counts differing by two or more - `""`.
