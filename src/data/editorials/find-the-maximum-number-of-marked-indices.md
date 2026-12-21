Each operation picks two distinct unmarked indices with $2 \cdot nums[i] \le nums[j]$ and marks both, so the answer is always even and at most $n$. With $n$ up to $10^5$ the traps are searching pairs naively in $O(n^2)$, or assuming the two indices must be adjacent after sorting - they need not be, and the pairing that maximizes the count is not "match each element with its successor".

## The key observation

After sorting, call the smaller element of a pair its left element and the larger its right element. If $p$ pairs exist, they can be rearranged so that the left elements are the $p$ smallest values and the right elements are the $p$ largest: replacing a left element by a smaller unused one keeps $2a \le b$ true, and replacing a right element by a larger unused one also keeps it true. Since $p \le \lfloor n/2 \rfloor$, the right elements always lie in the suffix starting at index $\lceil n/2 \rceil = (n+1)//2$.

## Approach

Sort `nums`, then greedily match: scan the right half with `j` and the left half with `i`. Whenever `2 * nums[i] <= nums[j]`, pair them and advance `i`. After the scan `i` is the maximum number of pairs, and the answer is `2 * i`.

```text
sort(nums)
i = 0
for j in (n + 1) // 2 .. n - 1:
    if nums[i] * 2 <= nums[j]:
        i += 1
return i * 2
```

The greedy is optimal by an exchange argument. Right elements are scanned in increasing order, and `nums[i]` is the smallest unused left element. If it fits `nums[j]`, pairing them is safe: any solution matching `j` with some other left element could swap in the smaller `nums[i]` without breaking the inequality, and leaving `i` for a later, larger right element cannot produce more pairs. If it does not fit, every unused left element is at least `nums[i]`, so none can pair with `nums[j]`, and skipping `j` loses nothing. By induction the scan never falls behind an optimal solution. The indices stay valid because `j` advances every iteration while `i` advances only on a match, so `i < j` always holds.

## Complexity

- **Time:** $O(n \log n)$ - dominated by sorting; the scan is linear.
- **Space:** $O(1)$ auxiliary besides the sort.

## Edge cases

- `n = 1`: no pair is possible, answer 0.
- All values equal and positive: $2a \le a$ fails, answer 0.
- Zeros: `[0, 0]` gives 2, `[0, 1]` gives 2, since $2 \cdot 0 \le$ anything.
- Odd `n`: the middle element can still be used as a right element, e.g. `[2, 4, 9]` marks 2 and 9.
- Duplicates: sorting keeps them adjacent but the two pointers may pair across them freely.
