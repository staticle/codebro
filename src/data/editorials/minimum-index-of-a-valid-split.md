An element is dominant in an array when it occurs strictly more than half the time. `nums` is guaranteed to have exactly one dominant element, and a split at `i` is valid when both `nums[0..i]` and `nums[i+1..n-1]` are non-empty and have the same dominant element. Return the minimum valid `i`, or `-1`. Recomputing the dominant of both sides for every split is $O(n^2)$; the guarantee of a unique dominant lets us do one pass.

## The key observation

If a split is valid with common dominant `x`, then `x` is the dominant of the whole array: `x` occurs more than half of the left part and more than half of the right part, so its total is more than half of `n`. Since `nums` has exactly one dominant element, `x` must be that element. So there is only ever one candidate - compute it once with its total count, then scan.

## Approach

- Count frequencies and take the element with the largest count as `x` with total `cnt` (the C reference finds it with Boyer-Moore voting and then recounts).
- Scan prefix lengths `i` from 1 to `n`, maintaining `cur`, the count of `x` in the prefix. Update only when `nums[i-1] == x`.
- At each such position, the split after index `i - 1` is valid exactly when `2 * cur > i` (`x` dominates the left) and `2 * (cnt - cur) > n - i` (`x` dominates the right). Return `i - 1` on the first hit.
- Return `-1` if none.

```text
count frequencies, x = most frequent, cnt = count(x)
cur = 0
for i from 1 to n:
    if nums[i - 1] == x:
        cur += 1
        if 2 * cur > i and 2 * (cnt - cur) > n - i:
            return i - 1
return -1
```

Necessity is the observation above; sufficiency is that both inequalities say `x` has a strict majority in its part, which makes `x` dominant there, so the split is valid with matching dominants. The scan returns the first valid `i`, hence the minimum. Checking only positions where `x` occurs is safe: on any other step `cur` is unchanged while `i` grows, so `2 * cur > i` can only turn from true to false, and the right inequality only gets harder too.

## Complexity

- **Time:** $O(n)$ - one counting pass and one scan.
- **Space:** $O(n)$ for the frequency map, $O(1)$ with Boyer-Moore voting.

## Edge cases

- `n = 1`: no split exists, answer `-1` - at `i = n` the right side is empty and `cnt - cur = 0` fails the right inequality.
- Dominant element at index 0: the split can be as early as `0` if the rest still has a majority (e.g. `[1, 1, 1]`).
- No valid split: `-1`.
- The right part must be non-empty, which the `i < n - 1` condition enforces.
- Exactly one dominant is guaranteed, so no tie-breaking between candidates is needed.
