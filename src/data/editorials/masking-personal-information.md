A personal-information string is either an email address or a phone number, and we must return a masked version of it. For an email, the name and domain are lowercased and every letter of the name except the first and last is replaced by exactly five asterisks - even when the name has only two letters. For a phone number, all separators are dropped, the last four digits are kept, and the country code (the digits before the final ten) becomes a run of asterisks inside a leading `+`. The detail that matters is that the mask is not length-preserving: an email always gets five asterisks, and the phone prefix depends only on how many digits precede the local number. The naive trap is to mask by position in the original string, which keeps separators around and makes the asterisk count depend on the name's length.

## Approach

- Decide the kind from the first character: a letter means an email (the input is guaranteed valid), otherwise it is a phone number.
- Email: lowercase the whole string, locate `@`, and return the first character, five asterisks, and the substring starting at the character just before `@` - that character is the last letter of the name, and the rest is the domain.
- Phone: keep only digits. Let `cnt = len(digits) - 10`, the country-code length. Build `suffix = "***-***-" + digits[-4:]`.
- Return `suffix` when `cnt == 0`, else `"+" + "*" * cnt + "-" + suffix`.

```text
if s[0] is a letter:
    s = lowercase(s)
    at = index of '@' in s
    return s[0] + "*****" + s[at - 1:]

digits = all digit characters of s
cnt = length(digits) - 10
suffix = "***-***-" + digits[-4:]
if cnt == 0:
    return suffix
return "+" + "*" * cnt + "-" + suffix
```

For an email, validity guarantees at least two letters in the name and that `@` follows it, so `s[0]` is the first name letter and `s[at-1]` is the last: the result lowercases both name and domain and hides the middle with exactly five asterisks, as specified. For a phone number, removing separators leaves the country code followed by the ten-digit local number, so the last four digits are the local suffix and `cnt` is exactly the country-code length; the four format cases (0-3 country digits) are all covered by the single prefix expression.

## Complexity

- **Time:** `O(|s|)` - one pass to lowercase or filter digits, plus constant work.
- **Space:** `O(|s|)` for the intermediate lowercased or digit-only string.

## Edge cases

- A two-letter name such as `AB@qq.com` still gets five asterisks: `a*****b@qq.com`.
- A phone number with no country code: `***-***-7890`.
- Country codes of one, two or three digits add one, two or three asterisks after the `+`.
- Any mix of `+`, `-`, `(`, `)` and spaces is irrelevant; only digits are kept.
- Uppercase letters in the domain are lowercased too.
- The `@` position, not a fixed index, determines where the name ends.
