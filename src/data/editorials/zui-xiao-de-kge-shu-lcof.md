Given an integer array `arr` and `k`, return `k` of its smallest numbers in any order. Constraints allow `0 <= k <= n <= 10000` and `0 <= arr[i] <= 10000`, so `k` can be zero or the whole array. The naive trap is to ignore `k = 0` (returning the first element or an accidental slice) or to assume the answer must be sorted - the examples explicitly accept either order. Repeated minimum scans are $O(nk)$, which is fine at this size but pointless.

## Approach

The reference sorts the array and returns the first `k` elements: Python does `arr.sort()` then `arr[:k]`; C++ does `sort(arr.begin(), arr.end())` then constructs a vector from `arr.begin()` to `arr.begin() + k`. After sorting, the first `k` positions hold exactly the `k` smallest values as a multiset, so any order within the answer is acceptable.

For context, this problem is usually asked with the expectation of something better when `k` is small or the data is streaming: a max-heap of size `k` gives $O(n \log k)$ and handles huge arrays, and quickselect gives $O(n)$ expected. Because values here are bounded by 10000, counting sort would also be linear. The reference keeps the simple sort because the constraints are tiny.

```text
sort arr in non-decreasing order
return arr[0 : k]
```

Correctness: let the sorted array be $a_0 \le a_1 \le \dots \le a_{n-1}$. For every $i < k$ and $j \ge k$ we have $a_i \le a_j$, so no element outside the prefix is smaller than an element inside it. Hence the prefix contains exactly the `k` smallest elements as a multiset, which is what the problem asks for; ties at the boundary make no difference because equal values are interchangeable.

## Complexity

- **Time:** $O(n \log n)$ - dominated by the sort; the slice is $O(k)$.
- **Space:** $O(k)$ for the returned vector (the sort is in place, $O(\log n)$ stack on average).

## Edge cases

- `k = 0`: returns an empty list.
- `k = n`: returns the whole array, sorted.
- Duplicates such as `[0,1,2,1]` with `k = 1`: returns `[0]`.
- Empty array with `k = 0`: returns `[]`.
- Already sorted input: the sort is cheap on nearly ordered data in many implementations.
