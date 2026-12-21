Return the smallest integer greater than `k` that is a multiple of `k` and uses only `digit1` and `digit2` in its decimal representation, or `-1` if no such integer fits in a signed 32-bit integer. The bound `k <= 1000` hides the real difficulty: the answer can be much longer than `k`. For `k = 1000` with digits 1 and 0 the smallest answer is 10000, and for awkward digit sets it can be longer still, so scanning multiples of `k` needs a bound you cannot justify. The naive trap is guessing such a bound, or iterating over integers and testing their digits, instead of generating only the numbers that can possibly qualify.

## Approach

Enumerate exactly the numbers whose digits come only from `digit1` and `digit2`, in increasing order, and stop at the first one that is both larger than `k` and divisible by `k`.

1. If both digits are 0, no positive number can be written, so return `-1`.
2. Sort the two digits so the smaller is generated first.
3. Start a FIFO queue with `0`. Each value `x` has children `x * 10 + digit1` and, when the digits differ, `x * 10 + digit2`.
4. Pop `x`. If `x > 2^31 - 1`, return `-1`. If `x > k` and `x % k == 0`, return `x`. Otherwise enqueue its children.

```text
if digit1 == 0 and digit2 == 0:
    return -1
if digit1 > digit2:
    swap(digit1, digit2)
q = queue([0])
loop:
    x = q.pop_front()
    if x > 2^31 - 1:
        return -1
    if x > k and x % k == 0:
        return x
    q.push_back(x * 10 + digit1)
    if digit1 != digit2:
        q.push_back(x * 10 + digit2)
```

The queue walks the tree of digit strings level by level, and within a level in lexicographic order because the smaller digit is appended first. A value first appears at its shortest representation, so first appearances come out in increasing numeric order. Later repeats come from leading zeros (`02` for 2) and are always values already popped, and `0` itself repeats forever but never qualifies because `k >= 1`. Hence the first pop that passes both tests is the smallest qualifying number. If none exists below the 32-bit limit, pops eventually exceed it and the loop returns `-1`; since at least one digit is nonzero, values do grow without bound.

## Complexity

- **Time:** `O(2^D)` where `D <= 10` is the digit count of the limit - the tree holds at most a couple of thousand nodes below `2^31 - 1`, and each divisibility test is `O(1)`.
- **Space:** `O(2^D)` for the queue.

## Edge cases

- Both digits 0: return `-1` immediately.
- `digit1 == digit2`: only one child per node, so numbers like 2, 22, 222 are generated once.
- `k` itself is made of the allowed digits: it still does not qualify, because the number must be strictly larger (`k = 2`, digits 0 and 2 gives 20).
- Answers much longer than `k`: `k = 1000`, digits 0 and 1 gives 10000.
- No multiple exists below the limit: the overflow check returns `-1`.
- Leading-zero duplicates: harmless, since they are never the first qualifying pop.
- `k = 1`: every number is a multiple, so the answer is the smallest allowed-digit number above 1.
