The Fibonacci sequence starts with $F(0) = 0$ and $F(1) = 1$, and every later term is the sum of the two before it. Given `n`, return `F(n)`; the constraint `n <= 30` keeps the result inside a 32-bit integer. The naive trap is the direct recursive definition: it is a faithful transcription, but it recomputes the same terms exponentially often - the call tree for `F(n)` has on the order of $2^n$ nodes even though there are only `n + 1` distinct subproblems.

## The key observation

Each term depends only on the two preceding terms. So the whole history can be kept in two variables: one for the current term and one for the next. Advancing one step replaces the pair `(a, b)` with `(b, a + b)`.

## Approach

The reference solution iterates that rolling pair:

- Start with `a = 0` and `b = 1`.
- Repeat `n` times: set `(a, b) = (b, a + b)`.
- Return `a`.

```text
a = 0
b = 1
repeat n times:
    a, b = b, a + b
return a
```

The invariant after `i` iterations is `a = F(i)` and `b = F(i + 1)`. It holds initially because `F(0) = 0` and `F(1) = 1`. If it holds after `i`, the simultaneous update makes the new `a` equal to the old `b = F(i + 1)` and the new `b` equal to `F(i) + F(i + 1) = F(i + 2)`, so it holds after `i + 1`. After `n` iterations `a = F(n)`, which is what is returned.

## Complexity

- **Time:** `O(n)` - one addition per iteration.
- **Space:** `O(1)` - two integers regardless of `n`.

A memoized recursion or a `dp` array would be `O(n)` space; matrix exponentiation would be `O(log n)` time but is unnecessary at this scale. The rolling pair is the smallest complete solution.

## Edge cases

- `n = 0`: the loop does not run and returns `a = 0`.
- `n = 1`: one iteration, returns 1.
- `n = 30`: `832040`, comfortably within a signed 32-bit integer.
- The decreasing `while (n--)` form used in the C++ and Java solutions stops exactly when `n` reaches 0, equivalent to the counted loop.
