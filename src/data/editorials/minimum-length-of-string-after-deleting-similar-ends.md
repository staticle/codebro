Given a string over `a`, `b`, `c`, repeatedly delete a non-empty equal-character prefix and an equal-character suffix of the same character that do not overlap, and minimize the length that remains. The length is up to `10^5`, so rebuilding the string after every deletion is `O(n^2)`; two pointers do the same work in `O(n)`.

The naive trap is deleting one character at a time from each end and forgetting that runs can be much longer than one: after removing a single `a` from each side of `aabaa` the ends are still `a`, so another operation is available. It is equally easy to get the stopping rule wrong - the process is indeed stuck once the end characters differ, but only after the whole runs have been consumed.

## Approach

Two pointers `i` and `j` mark the remaining substring `s[i..j]`.

- While `i < j` and `s[i] == s[j]`, the ends can be deleted together. Let `c = s[i]`.
- Advance `i` while the next character is still `c` and stays left of `j`, consuming the whole left run.
- Retreat `j` while the previous character is still `c` and stays right of `i`, consuming the whole right run.
- Move inward: `i += 1`, `j -= 1`.
- Return `max(0, j - i + 1)`.

```text
i = 0
j = len(s) - 1
while i < j and s[i] == s[j]:
    c = s[i]
    while i + 1 < j and s[i + 1] == c:
        i += 1
    while i < j - 1 and s[j - 1] == c:
        j -= 1
    i += 1
    j -= 1
return max(0, j - i + 1)
```

An operation only removes characters from the ends, so the remaining string is always a substring, and it requires equal end characters. By induction, after each operation greedy's interval is contained in the interval left by any other legal strategy: both delete from the same ends, and greedy deletes whole runs, hence at least as much on each side. When greedy stops, either `s[i] != s[j]` - and then no strategy can continue, because any superset interval has the same end characters, runs being consumed whole - or `i >= j`, where the remainder is empty or a single character. A contained interval is never longer, so greedy's final length is minimal.

## Complexity

- **Time:** $O(n)$ - each pointer moves monotonically, one pass in total.
- **Space:** $O(1)$ - two indices, no copies of the string.

## Edge cases

- Ends differ from the start (`"ca"`): no operation, answer `2`.
- Even palindrome (`"abba"`): the ends eat each other, answer `0`.
- Single character: `i == j`, answer `1`.
- All one character: a single character gives `1`; two or more can always be split into a prefix and a suffix, so `0`.
- Runs meeting in the middle: `j - i + 1` evaluates to `0`, and the clamp keeps it from ever being negative.
- `"aabaa"`: deleting maximal runs leaves `"b"`, length `1`, while deleting less first can leave length `2` - greedy is the better choice.
