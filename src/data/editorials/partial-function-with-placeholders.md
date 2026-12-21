`partial(fn, args)` returns a new function. When that function is called with some values, each `"_"` in `args` is replaced, left to right, by those values starting at index 0, any remaining values are appended to the end, and `fn` is invoked with the completed list spread as separate positional arguments. Up to $5 \times 10^4$ entries means each call must run in linear time, and the placeholder count is guaranteed not to exceed the number of supplied values, so a replacement always has a value available.

## Approach

The reference solution closes over both `fn` and `args` and returns `partial_fn(*rest_args)`:

1. Keep an `index` into `rest_args`, starting at 0.
2. Scan `args` once by position; for every entry equal to `"_"`, write `rest_args[index]` there and increment `index`.
3. Append every remaining `rest_args[index:]` to `args` in order.
4. Return `fn(*args)`.

The closure is the whole mechanism: `partial_fn` remembers `fn` and the same `args` list between the call to `partial` and the later call to `partial_fn`. The scan finishes before the appends begin, so the set of placeholder positions cannot change while it runs.

```text
partial(fn, args):
    partial_fn(rest_args...):
        index = 0
        for position in 0 .. len(args)-1:
            if args[position] == "_":
                args[position] = rest_args[index]
                index += 1
        while index < len(rest_args):
            args.append(rest_args[index])
            index += 1
        return fn(args...)
    return partial_fn
```

The invariant after processing position `p` is that `index` equals the number of placeholders in `args[0..p]`, each already replaced by the corresponding `rest_args` value in order, while placeholders to the right are untouched. The trailing loop then appends exactly the values not consumed, in order, so `fn` receives the original fixed arguments with placeholders filled and extras appended - precisely the contract. Since placeholders never outnumber values, `rest_args[index]` is always in range during replacement.

## Complexity

- **Time:** `O(|args| + |restArgs|)` per invocation - one scan plus one append pass.
- **Space:** `O(1)` auxiliary beyond the captured list, which is mutated in place.

## Edge cases

- No placeholders - all supplied values are appended.
- As many placeholders as values - nothing is appended.
- More values than placeholders - the extras go to the end in order.
- A supplied value that happens to be `"_"` - it is a value, since only positions of the original `args` are scanned.
- Calling `partialFn` twice - the captured `args` was mutated by the first call, so the second sees no placeholders; copy `args` per call if reuse is needed.
- `fn` of fixed arity - extra arguments follow `fn`'s own rules; this wrapper adds nothing.
