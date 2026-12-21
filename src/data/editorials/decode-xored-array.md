Given `encoded`, where `encoded[i] = arr[i] XOR arr[i+1]`, and `arr[0] = first`, reconstruct the hidden array. There is nothing to search: once the first element is known every other element is forced, one step at a time. The naive trap would be treating this as an inference problem over many candidate arrays, when it is a single left-to-right fold.

## The key observation

XOR is its own inverse. From `encoded[i] = arr[i] XOR arr[i+1]`, XOR-ing both sides with `arr[i]` gives `arr[i+1] = arr[i] XOR encoded[i]`. Bit by bit this is just the observation that `a ^ b ^ b = a`: each encoded value tells you exactly which bits differ between consecutive elements, so knowing one element determines the next.

## Approach

Start the answer with `first`, then for each encoded value append the XOR of the previous answer element with it.

```text
ans = [first]
for x in encoded:
    ans.push(ans[ans.length - 1] ^ x)
return ans
```

By induction `ans[i] = arr[i]`: the base is `ans[0] = first = arr[0]`, and the step uses `arr[i+1] = arr[i] XOR encoded[i]`, valid because `(a XOR b) XOR b = a` for every bit pattern. The result has `encoded.length + 1 = n` entries, exactly the original array, and it is unique - no choice is ever made.

## Complexity

- **Time:** $O(n)$ - one XOR per encoded element.
- **Space:** $O(n)$ for the returned array, $O(1)$ beyond it.

## Edge cases

- `first = 0`: the array is built purely from the encoded values.
- Repeated values in `arr`: XOR handles them naturally, no special casing.
- `encoded` values of 0: consecutive elements are equal, and the fold correctly repeats the previous value.
- Empty `encoded`: not allowed by the constraints (`n >= 2`), but the loop would simply return `[first]`.
- Values up to $10^5$: well within 32-bit range, so no overflow concerns in any language.
- The answer is unique, so no tie-breaking or validation of the input is needed.
