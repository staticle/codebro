We may change at most three elements of `nums` to any values, and want the final `max - min` as small as possible. The array can hold $10^5$ entries, so an approach that pairs each choice of elements with candidate replacement values is hopeless: the value space is unbounded. The naive trap is a minimax search over triples of elements and possible target values; noticing that only the ends of the sorted array can matter collapses the problem to four candidates.

## The key observation

Moved elements are free to take any value, so they never have to widen the final range: in an optimal solution each moved element sits inside the range of the elements that were never moved. The answer is therefore the smallest range of a set of `n - 3` untouched elements. Any such set is contained in a window obtained by discarding `l` smallest and `r` largest elements of the sorted array with `l + r = 3`, and the smallest enclosing window has range no larger than the set's own range. So it suffices to try the four windows.

## Approach

If `n <= 4`, change everything except one element to equal it and the difference is 0. Otherwise sort `nums`, and for `l = 0 .. 3` let `r = 3 - l`: the surviving window is `nums[l .. n-1-r]`, with range `nums[n-1-r] - nums[l]`. Return the minimum of the four.

```text
n = len(nums)
if n < 5:
    return 0
sort nums ascending
ans = infinity
for l in 0 .. 3:
    r = 3 - l
    ans = min(ans, nums[n-1-r] - nums[l])
return ans
```

For any strategy, let `a` and `b` be the smallest and largest untouched elements. Every element outside `[a, b]` was moved, so there are at most `l` elements below `a` and at most `r` elements above `b` with `l + r <= 3`. Padding to `l + r = 3` only removes more elements, so one of the four windows has range at most `b - a`. Conversely, each window is achievable: move the at most three elements outside it to any value inside it. Taking the minimum over the four windows is therefore exactly the optimum.

## Complexity

- **Time:** $O(n \log n)$ for the sort, plus $O(1)$ for the four candidates.
- **Space:** $O(1)$ auxiliary (the sort is in place; a typical library sort uses $O(\log n)$ stack).

## Edge cases

- `n <= 4`: the answer is always 0, even with wildly different values.
- Duplicate values: sorting keeps them adjacent, and a window may have range 0.
- Negative values: sorting handles them; only differences are used.
- `n = 5`: exactly one window per `l`, and two elements always survive.
- Already equal arrays: every window has range 0.
