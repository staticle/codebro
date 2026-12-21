Given a digit permutation `mapping` and an array `nums`, sort `nums` by the value obtained after replacing each digit through `mapping`, keep ties in input order, and return the original numbers. With up to $3 \cdot 10^4$ numbers below $10^9$, the work is the mapping and the sort. The naive traps are sorting by the mapped digit string lexicographically - `"10" < "2"` although 10 > 2 - or mishandling leading zeros and the single-digit zero.

## The key observation

The mapped value is an ordinary integer: leading zeros disappear, so `338 -> 007 = 7` and `38 -> 07 = 7`. Stability is exactly what sorting `(mapped, index)` pairs provides, since equal keys fall back to the original position. And `nums[i] = 0` maps to `mapping[0]`, a case a plain digit loop would miss because it never runs.

## Approach

Map one number at a time: peel digits from the least significant end, accumulate `place * mapping[digit]`, and multiply `place` by 10 each step. This builds the mapped value numerically, so leading zeros vanish automatically. Handle zero explicitly. Then build `(mapped, index)` for every element, sort the pairs, and emit `nums[index]` in that order.

```text
def mapped(x):
    if x == 0:
        return mapping[0]
    y = 0
    place = 1
    while x > 0:
        y += place * mapping[x % 10]
        place *= 10
        x //= 10
    return y

pairs = [(mapped(nums[i]), i) for i in range(len(nums))]
sort pairs ascending          # ties compare the index: input order
return [nums[i] for (_, i) in pairs]
```

Correctness: by induction on the number of peeled digits, `y` after the loop is the integer whose decimal digits are the mapped digits of the peeled suffix, with positions preserved by `place`. The pair sort orders by mapped value first and by original index on ties, which is precisely the required stable order. The output indexes back into the untouched input, so elements are never replaced by their mapped values.

## Complexity

- **Time:** $O(n \cdot d + n \log n)$ with $d \le 9$ digits - mapping each number, then sorting.
- **Space:** $O(n)$ for the pairs and the result.

## Edge cases

- `nums[i] = 0`: returns `mapping[0]`, not necessarily 0.
- Identity mapping: the output is the input sorted by value, ties by index.
- Two numbers with the same mapped value, e.g. `338` and `38` both mapping to 7: the index tie-break keeps their input order.
- Duplicate numbers: same mapped value, index keeps them in place.
- A mapping that sends a leading digit to 0: that digit's place value vanishes, which the numeric accumulation handles.
- All mapped values equal, e.g. a constant mapping: the result is exactly the input.
