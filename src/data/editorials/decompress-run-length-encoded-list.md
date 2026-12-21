`nums` is an even-length list of `[frequency, value]` pairs; return the concatenation of `frequency` copies of `value` for each pair in order. There is no algorithmic subtlety here - the traps are mechanical: stepping by one instead of two, reading `nums[i]` as the value instead of the frequency, or indexing `nums[i + 1]` without guaranteeing an even length.

## Approach

- Iterate `i` over the even indices `0, 2, 4, ...`.
- For each pair, append `nums[i + 1]` exactly `nums[i]` times.
- Return the accumulated list.

```text
ans = []
for i = 0 to len(nums) - 1 step 2:
    repeat nums[i] times:
        ans.append(nums[i + 1])
return ans
```

The Python reference expresses the same thing as a nested list comprehension: `[nums[i + 1] for i in range(0, len(nums), 2) for _ in range(nums[i])]`; the Java reference uses two explicit loops and converts the list to an array.

Each outer iteration reads one pair `(freq, val) = (nums[i], nums[i + 1])` and appends `val` exactly `freq` times, so the block it produces is precisely the sublist the pair describes. The outer loop visits the pairs left to right, so the final list is exactly the required concatenation of sublists. Nothing depends on the values themselves, only on the pairing and the counts.

## Complexity

- **Time:** `O(f)` where `f` is the total output length, the sum of frequencies - one append per emitted element.
- **Space:** `O(f)` for the output; `O(1)` auxiliary.

## Edge cases

- `[1, 2, 3, 4]` -> `[2, 4, 4, 4]`.
- `[1, 1, 2, 3]` -> `[1, 3, 3]`.
- Frequency `1`: the value appears exactly once.
- A single pair `[2, 5]` -> `[5, 5]`.
- Maximum input (50 pairs of frequency 100): 5000 output elements.
- The length is guaranteed even, so `nums[i + 1]` always exists.
- Frequencies are positive, so no pair produces an empty block.
