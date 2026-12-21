A network of $n$ servers is a connected graph; server 0 is the master and every other server is a data server. At second 0 each data server sends a message along a shortest path to the master. The master processes it instantly and replies along the reverse path. A data server that has not yet received its reply resends every `patience[i]` seconds, and the network is idle from the first second with no message in transit or arriving. Return that second.

The naive trap is simulating second by second. Distances and patience can both be $10^5$, so the last reply can arrive around $4 \cdot 10^5$ seconds in - and a per-second simulation tracking every server's messages is far too much work. Another trap is to stop at the first reply: a server keeps resending while an earlier reply is still travelling, so the *last* reply, not the first, decides when the network goes quiet.

## The key observation

Messages always take shortest paths, so the only thing that matters about a server is its BFS distance $d$ from server 0; the round trip takes $t = 2d$. Server $i$ first sends at time 0 and resends at $p, 2p, \dots$ where $p = patience[i]$, as long as no reply has arrived. The first reply arrives at time $t$, so resends happen exactly at multiples of $p$ strictly below $t$. The last resend is at $\lfloor (t-1)/p \rfloor p$, and its reply arrives at that time plus $t$. One second later the network is idle, since that second begins with nothing in transit.

## Approach

One BFS from server 0 gives each server's distance. The reference computes the answer during the BFS, level by level: when a server $v$ is first discovered at distance $d$, it updates the maximum with the formula above.

```text
build adjacency list
queue = [0], visited = {0}, d = 0, ans = 0
while queue is not empty:
    d += 1
    t = 2 * d
    for each u in the current BFS layer:
        for each unvisited neighbor v:
            mark v visited and enqueue it
            ans = max(ans, ((t - 1) // patience[v]) * patience[v] + t + 1)
return ans
```

BFS discovers each server once, at its shortest distance, so $t$ is the true round-trip time. For each server the formula is the arrival time of its final reply plus one; the maximum over servers is the first second at which none remain. Server 0 never sends, so it is skipped.

## Complexity

- **Time:** $O(n + m)$ - each server and edge is handled once.
- **Space:** $O(n + m)$ for the adjacency list, queue and visited set.

## Edge cases

- $n = 2$: one data server at distance 1, $t = 2$.
- Large patience ($p > t$): no resend, idle at $t + 1$.
- $p = 1$: a resend every second until the reply, so the last is at $t-1$ and the answer is $2t$.
- Several servers: the maximum, not the sum, decides.
- A reply arriving exactly at a multiple of $p$: no resend at that second, which is why the formula uses $t-1$.
