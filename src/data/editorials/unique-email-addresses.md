Each email has a local name and a domain. Before delivery, dots in the local name are ignored and everything from the first `+` in the local name is dropped; the domain is untouched. Count how many distinct mailboxes actually receive mail.

The naive trap is normalizing the whole address: `lee.tcode.com` is a domain and its dot matters, while `test.email` loses its dot. A `+` after the `@` must not truncate anything either. With at most 100 short emails, efficiency is not the issue - precision about which rules apply where is.

## Approach

Put every normalized address in a set:

1. Split on the single `@` into `local` and `domain`.
2. Walk `local`: skip `'.'`, stop at the first `'+'`, otherwise keep the character.
3. Reassemble `normalized + "@" + domain` and insert it.
4. Return the set's size.

The domain is appended verbatim, so its dots and plus signs survive.

```text
seen = set()
for email in emails:
    local, domain = email.split('@')
    t = []
    for c in local:
        if c == '.': continue
        if c == '+': break
        t.append(c)
    seen.add(join(t) + '@' + domain)
return len(seen)
```

The forwarding rules say exactly this: two addresses reach the same mailbox iff their domains are identical and their local names become equal after deleting dots and truncating at the first `+`. The loop implements that normalization character by character - once `+` is seen nothing after it is appended, so later dots or letters cannot leak in. Storing the canonical `local@domain` in a set keeps exactly one representative per mailbox, so its size is the number of distinct recipients.

## Complexity

- **Time:** $O(L)$ where $L$ is the total length of all emails - each character is examined once.
- **Space:** $O(L)$ for the set of normalized strings.

## Edge cases

- `"test.email+alex@leetcode.com"` and `"test.e.mail+bob.cathy@leetcode.com"` normalize to the same address.
- `"testemail+david@lee.tcode.com"` keeps `lee.tcode.com`, so it differs from the leetcode one (example 1 gives 2).
- No `+` or `.`: the address is unchanged.
- `"a+@b.com"` becomes `"a@b.com"`; a local name cannot start with `+`, but a trailing one is fine.
- Duplicate addresses in the input collapse in the set.
- Multiple dots, `"a.b.c@d.com"`: becomes `"abc@d.com"`.
