Requests arrive at strictly increasing times and must be assigned to servers by the stated rule: request `i` prefers server `i % k`, otherwise the next available server in cyclic order, and it is dropped when all servers are busy. A server handles one request at a time and frees up when its load elapses. Return every server that handled the maximum number of requests. The naive traps are scanning all `k` servers for each arrival (`O(Nk)` with both up to `10^5`) and forgetting that a server finishing exactly at an arrival time is already free.

## Approach

- Keep a count array `cnt` of handled requests per server.
- Keep a min-heap `busy` of `(end time, server)` and a sorted set `free` of idle servers, initially `0 .. k-1`.
- For request `i` with start time `arrival[i]`: pop every busy server whose end time is `<= start` and insert it into `free`.
- If `free` is empty, drop the request.
- Otherwise choose the smallest free server `>= i % k`; if none exists, wrap to the smallest free server. Increment its count, push `(start + load[i], server)` onto `busy`, and remove it from `free`.
- Finally return all indices whose count equals the maximum count.

```text
cnt = [0] * k
busy = min-heap of (end, server)
free = sorted set {0 .. k-1}
for i in 0 .. len(arrival) - 1:
    start = arrival[i]
    while busy and busy.top.end <= start:
        free.add(pop(busy).server)
    if free is empty:
        continue
    server = smallest in free >= i % k, else smallest in free
    cnt[server] += 1
    push(busy, (start + load[i], server))
    free.remove(server)
mx = max(cnt)
return [i where cnt[i] == mx]
```

By induction, before request `i` the heap holds exactly the servers still occupied, keyed by true end time, and `free` holds exactly the rest. Releasing those with `end <= start` is correct because a server that finishes at the arrival instant is available. The sorted-set lookup reproduces the assignment rule literally: the preferred server if free, otherwise the next one cyclically. Thus the simulation computes exactly the counts the problem defines, and filtering by the maximum is direct.

## Complexity

- **Time:** `O((N + k) log k)` - each request and each release performs a heap or ordered-set operation; `N` is the number of requests.
- **Space:** `O(k)` for the heap, the free set, and the counts.

## Edge cases

- All servers busy: the request is dropped and changes nothing.
- `k = 1`: every request goes to server 0 or is dropped, and `[0]` is returned.
- Wrap-around: when `i % k` is past the largest free server, the smallest one is chosen.
- Ties for busiest: all such servers are returned in increasing order.
- A server freeing exactly at `arrival[i]` must be released before the assignment.
