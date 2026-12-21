We have $k$ sorted lists and need the narrowest interval $[a, b]$ containing at least one value from every list; on equal width the interval with the smaller $a$ wins. With $k$ up to 3500 and lists up to 50 long there can be 175000 values, so enumerating endpoint pairs is hopeless. A naive pointer-per-list scan is easy to get subtly wrong: comparing widths without the tie-break, or advancing the wrong list, can miss the optimum. Flattening the values and sliding a window over them is more mechanical and has no such choices.

## Approach

Turn every list entry into a pair `(value, listIndex)` and sort all pairs by value. Any covering range can be shrunk until its endpoints are actual values, so it is enough to examine contiguous windows of this sorted sequence. Maintain a window `[left, right]` and a counter of how many entries from each list it contains.

For each right endpoint, add its list to the counter. While the window contains all $k$ lists it is a valid candidate: compare `right.value - left.value` with the best width, breaking ties by smaller `left.value`; then remove the left entry from the counter and advance left. Shrinking after each candidate is what keeps windows minimal - the last covering window for a given right endpoint has the largest possible left endpoint that still covers every list.

```text
pairs = [(value, listIndex) for every value in every list]
sort pairs by value
count = empty map
left = 0
best = [-inf, inf]
for right in 0 .. len(pairs) - 1:
    (b, list) = pairs[right]
    count[list] += 1
    while count contains all k lists:
        a = pairs[left].value
        if (b - a, a) is better than (best width, best start):
            best = [a, b]
        count[pairs[left].list] -= 1
        if that count reaches 0: erase it
        left += 1
return best
```

Every window examined while covering all lists contains at least one element of each list, so its endpoints form a valid range. Conversely, take an optimal range whose endpoints are values that are actually used. The algorithm records every minimal covering window, and any covering window that is not minimal can lose elements from the left while still covering, which strictly improves the width or improves the tie-break with an equal width. So an optimal range is either recorded itself or dominated by a recorded one, and the recorded best is optimal. Since every list is non-empty, the first covering window replaces the initial sentinel.

## Complexity

- **Time:** $O(N \log N)$ with $N$ the total number of elements - the sort dominates; the sliding window touches each pair at most twice, and counter operations are constant time on average.
- **Space:** $O(N)$ for the flattened pairs plus $O(k)$ for the counter.

## Edge cases

- $k = 1$: the window shrinks to a single element and the answer is `[x, x]`.
- Identical lists such as three copies of `[1,2,3]`: the answer is `[1,1]`.
- Duplicate values across or within lists: each occurrence counts toward its list.
- Negative values: sorting and width arithmetic handle them unchanged.
- Equal widths: the smaller start is kept, matching the statement's tie-break.
- Lists of length one: the answer spans the minimum and maximum of those single values.
