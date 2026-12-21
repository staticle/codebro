For each query `q`, we need the index of the `q`-th occurrence of `x` in `nums`, or `-1` if there are fewer than `q` of them. With $10^5$ elements and $10^5$ queries, rescanning the array per query is `O(n q)` - about $10^{10}$ steps - and is the trap. The occurrences of `x` never change between queries, so the work should be shared.

## The key observation

All answers are determined by one ordered list: the indices where `nums[i] == x`, collected left to right. The `q`-th occurrence is simply `ids[q-1]`, and a query larger than the list length is `-1`. Building the list costs one pass, and every query afterwards is an array lookup.

## Approach

Scan `nums` once and append each index whose value is `x`. Then map each query `q` to `ids[q-1]` when `q-1` is in range, and to `-1` otherwise.

```text
ids = []
for i in 0..n-1:
    if nums[i] == x:
        ids.push(i)
answer = []
for q in queries:
    if q - 1 < len(ids):
        answer.push(ids[q - 1])
    else:
        answer.push(-1)
return answer
```

The invariant is that `ids[j]` is the index of the `(j+1)`-th occurrence of `x`: the scan visits indices in increasing order, so appending preserves both membership and order. Consequently `ids[q-1]` is exactly the requested occurrence index, and the bounds check corresponds exactly to "fewer than `q` occurrences". Queries are independent, so they can be answered in any order.

## Complexity

- **Time:** `O(n + q)` - one scan plus one lookup per query.
- **Space:** `O(n)` for the occurrence list (plus the output).

## Edge cases

- `x` absent from `nums`: `ids` is empty and every query answers `-1`.
- A query equal to the number of occurrences returns the last occurrence.
- A query beyond the count returns `-1`.
- `q = 1` returns the first occurrence, which may be index `0`; in JavaScript, use `??` rather than `||`, since `0` is falsy and would incorrectly become `-1`.
- Repeated queries are harmless because the list is immutable after construction.
- `x` may appear up to $10^5$ times, so the list must not be preallocated to a smaller size.
