import { entryName } from '../driver';
import type { HarnessCase } from './protocol';

interface CppHarnessInput {
  code: string;
  functionName: string;
  cases: HarnessCase[];
}

/** A per-case record printed by the C++ harness as `__CODEBRO_RESULT__<json>`. */
export interface CppCaseRecord {
  caseId: string;
  ok: boolean;
  actual?: string;
  error?: string;
  durationMs?: number;
}

/** JSON string literals are valid C++ string literals for our payloads. */
function cppString(value: string): string {
  return JSON.stringify(value);
}

function cppNumber(value: number): string {
  return Number.isFinite(value) ? String(value) : '0';
}

/** One `__codebro::Value` expression for a parsed case argument. */
function cppValue(value: unknown): string {
  if (typeof value === 'boolean') return `__codebro::Value::makeBool(${value})`;
  if (typeof value === 'number') return `__codebro::Value::makeNumber(${cppNumber(value)})`;
  if (typeof value === 'string') return `__codebro::Value::makeString(${cppString(value)})`;
  if (Array.isArray(value)) {
    return `__codebro::Value::makeArray({${value.map(cppValue).join(', ')}})`;
  }
  if (value && typeof value === 'object') {
    const fields = Object.entries(value as Record<string, unknown>)
      .map(([key, entry]) => `{${cppString(key)}, ${cppValue(entry)}}`)
      .join(', ');
    return `__codebro::Value::makeObject({${fields}})`;
  }
  return '__codebro::Value::makeNull()';
}

function caseInitializers(cases: HarnessCase[]): string {
  return cases
    .map((testCase) => `    {${cppString(testCase.caseId)}, ${cppValue(testCase.args)}},`)
    .join('\n');
}

/** LeetCode-style prelude: the standard headers and `using namespace std;` solutions expect. */
const CPP_PRELUDE = String.raw`#include <algorithm>
#include <bitset>
#include <chrono>
#include <climits>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <deque>
#include <functional>
#include <iomanip>
#include <iostream>
#include <limits>
#include <list>
#include <map>
#include <numeric>
#include <queue>
#include <set>
#include <sstream>
#include <stack>
#include <string>
#include <tuple>
#include <type_traits>
#include <unordered_map>
#include <unordered_set>
#include <utility>
#include <vector>
using namespace std;
`;

/** LeetCode's node types, for problems that declare ListNode/TreeNode parameters. */
const CPP_LIST_NODE = String.raw`
struct ListNode {
  int val;
  ListNode* next;
  ListNode() : val(0), next(nullptr) {}
  explicit ListNode(int x) : val(x), next(nullptr) {}
  ListNode(int x, ListNode* next) : val(x), next(next) {}
};
`;

const CPP_TREE_NODE = String.raw`
struct TreeNode {
  int val;
  TreeNode* left;
  TreeNode* right;
  TreeNode() : val(0), left(nullptr), right(nullptr) {}
  explicit TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
  TreeNode(int x, TreeNode* left, TreeNode* right) : val(x), left(left), right(right) {}
};
`;

/** Node types the user's code does not already declare. */
function nodeSource(code: string): string {
  const listNode = /\b(?:struct|class)\s+ListNode\b\s*[{:]/.test(code) ? '' : CPP_LIST_NODE;
  const treeNode = /\b(?:struct|class)\s+TreeNode\b\s*[{:]/.test(code) ? '' : CPP_TREE_NODE;
  return `${listNode}${treeNode}`;
}

/** Runtime value tree the generated case arguments build, plus JSON converters. */
const CPP_SUPPORT = String.raw`
namespace __codebro {

std::string quote(const std::string& text);

struct Value {
  enum class Kind { Null, Bool, Number, String, Array, Object };
  Kind kind = Kind::Null;
  bool boolValue = false;
  double numberValue = 0;
  std::string textValue;
  std::vector<Value> items;
  std::map<std::string, Value> fields;

  /** The value's JSON text, used for dynamic any/object parameters. */
  std::string json() const {
    switch (kind) {
      case Kind::Null: return "null";
      case Kind::Bool: return boolValue ? "true" : "false";
      case Kind::Number: {
        std::ostringstream out;
        out << numberValue;
        return out.str();
      }
      case Kind::String: return quote(textValue);
      case Kind::Array: {
        std::string out = "[";
        for (size_t index = 0; index < items.size(); index++) {
          if (index) out += ',';
          out += items[index].json();
        }
        return out + ']';
      }
      case Kind::Object: {
        std::string out = "{";
        bool first = true;
        for (const auto& entry : fields) {
          if (!first) out += ',';
          first = false;
          out += quote(entry.first) + ':' + entry.second.json();
        }
        return out + '}';
      }
    }
    return "null";
  }

  static Value makeNull() { return Value{}; }
  static Value makeBool(bool value) {
    Value result;
    result.kind = Kind::Bool;
    result.boolValue = value;
    return result;
  }
  static Value makeNumber(double value) {
    Value result;
    result.kind = Kind::Number;
    result.numberValue = value;
    return result;
  }
  static Value makeString(std::string value) {
    Value result;
    result.kind = Kind::String;
    result.textValue = std::move(value);
    return result;
  }
  static Value makeArray(std::vector<Value> value) {
    Value result;
    result.kind = Kind::Array;
    result.items = std::move(value);
    return result;
  }
  static Value makeObject(std::map<std::string, Value> value) {
    Value result;
    result.kind = Kind::Object;
    result.fields = std::move(value);
    return result;
  }
};

template <class>
inline constexpr bool alwaysFalse = false;

/** Converts one JSON argument to the C++ parameter type. */
template <class T, class Enable = void>
struct Converter {
  static T convert(const Value&) {
    static_assert(alwaysFalse<T>,
                  "codebro: unsupported C++ parameter type (supported: arithmetic, char, string, pair, "
                  "vector, deque, list, set, map, unordered_map)");
    return T{};
  }
};

template <class T>
struct Converter<T, std::enable_if_t<std::is_arithmetic_v<T>>> {
  static T convert(const Value& value) {
    if (value.kind == Value::Kind::Bool) return static_cast<T>(value.boolValue);
    if (value.kind == Value::Kind::String) return static_cast<T>(std::strtod(value.textValue.c_str(), nullptr));
    return static_cast<T>(value.numberValue);
  }
};

template <>
struct Converter<char, void> {
  static char convert(const Value& value) {
    if (value.kind == Value::Kind::String && !value.textValue.empty()) return value.textValue[0];
    return static_cast<char>(value.numberValue);
  }
};

template <>
struct Converter<std::string, void> {
  static std::string convert(const Value& value) {
    if (value.kind == Value::Kind::String) return value.textValue;
    if (value.kind == Value::Kind::Object || value.kind == Value::Kind::Array) return value.json();
    if (value.kind == Value::Kind::Bool) return value.boolValue ? "true" : "false";
    std::ostringstream out;
    out << value.numberValue;
    return out.str();
  }
};

/** LeetCode node types: arguments arrive as node objects (val/next, ...). */
template <>
struct Converter<ListNode*, void> {
  static ListNode* convert(const Value& value) {
    if (value.kind == Value::Kind::Array) {
      ListNode* head = nullptr;
      for (auto item = value.items.rbegin(); item != value.items.rend(); ++item) {
        head = new ListNode(static_cast<int>(item->numberValue), head);
      }
      return head;
    }
    if (value.kind != Value::Kind::Object) return nullptr;
    auto val = value.fields.find("val");
    ListNode* node = new ListNode(val == value.fields.end() ? 0 : static_cast<int>(val->second.numberValue));
    auto next = value.fields.find("next");
    if (next != value.fields.end()) node->next = convert(next->second);
    return node;
  }
};

template <>
struct Converter<TreeNode*, void> {
  static TreeNode* convert(const Value& value) {
    if (value.kind == Value::Kind::Array) return fromArray(value.items);
    if (value.kind != Value::Kind::Object) return nullptr;
    auto val = value.fields.find("val");
    TreeNode* node = new TreeNode(val == value.fields.end() ? 0 : static_cast<int>(val->second.numberValue));
    auto left = value.fields.find("left");
    if (left != value.fields.end()) node->left = convert(left->second);
    auto right = value.fields.find("right");
    if (right != value.fields.end()) node->right = convert(right->second);
    return node;
  }

 private:
  /** Level-order array form: null marks a missing child, as LeetCode passes it. */
  static TreeNode* fromArray(const std::vector<Value>& items) {
    if (items.empty() || items[0].kind == Value::Kind::Null) return nullptr;
    TreeNode* root = new TreeNode(static_cast<int>(items[0].numberValue));
    std::vector<TreeNode*> queue{root};
    size_t head = 0;
    size_t index = 1;
    while (head < queue.size() && index < items.size()) {
      TreeNode* node = queue[head++];
      for (TreeNode** side : {&node->left, &node->right}) {
        if (index >= items.size()) break;
        const Value& item = items[index++];
        if (item.kind == Value::Kind::Null) continue;
        *side = new TreeNode(static_cast<int>(item.numberValue));
        queue.push_back(*side);
      }
    }
    return root;
  }
};

template <class T>
struct Converter<std::vector<T>, void> {
  static std::vector<T> convert(const Value& value) {
    std::vector<T> result;
    if constexpr (std::is_same_v<T, char>) {
      if (value.kind == Value::Kind::String) return std::vector<char>(value.textValue.begin(), value.textValue.end());
    }
    for (const Value& item : value.items) result.push_back(Converter<T>::convert(item));
    return result;
  }
};

template <class T>
struct Converter<std::deque<T>, void> {
  static std::deque<T> convert(const Value& value) {
    std::deque<T> result;
    for (const Value& item : value.items) result.push_back(Converter<T>::convert(item));
    return result;
  }
};

template <class T>
struct Converter<std::list<T>, void> {
  static std::list<T> convert(const Value& value) {
    std::list<T> result;
    for (const Value& item : value.items) result.push_back(Converter<T>::convert(item));
    return result;
  }
};

template <class T>
struct Converter<std::set<T>, void> {
  static std::set<T> convert(const Value& value) {
    std::set<T> result;
    for (const Value& item : value.items) result.insert(Converter<T>::convert(item));
    return result;
  }
};

template <class K, class V>
struct Converter<std::map<K, V>, void> {
  static std::map<K, V> convert(const Value& value) {
    std::map<K, V> result;
    for (const auto& entry : value.fields) {
      result.emplace(Converter<K>::convert(Value::makeString(entry.first)), Converter<V>::convert(entry.second));
    }
    return result;
  }
};

template <class K, class V>
struct Converter<std::unordered_map<K, V>, void> {
  static std::unordered_map<K, V> convert(const Value& value) {
    std::unordered_map<K, V> result;
    for (const auto& entry : value.fields) {
      result.emplace(Converter<K>::convert(Value::makeString(entry.first)), Converter<V>::convert(entry.second));
    }
    return result;
  }
};

template <class A, class B>
struct Converter<std::pair<A, B>, void> {
  static std::pair<A, B> convert(const Value& value) {
    return {Converter<A>::convert(value.items[0]), Converter<B>::convert(value.items[1])};
  }
};

/* ---- JSON output ---- */

inline std::string quote(const std::string& text) {
  std::string out = "\"";
  for (const unsigned char c : text) {
    switch (c) {
      case '"': out += "\\\""; break;
      case '\\': out += "\\\\"; break;
      case '\n': out += "\\n"; break;
      case '\r': out += "\\r"; break;
      case '\t': out += "\\t"; break;
      default:
        if (c < 0x20) {
          char escape[8];
          std::snprintf(escape, sizeof escape, "\\u%04x", c);
          out += escape;
        } else {
          out += static_cast<char>(c);
        }
    }
  }
  return out + '"';
}

template <class T>
std::string encodeNumber(T value) {
  if constexpr (std::is_same_v<T, bool>) {
    return value ? "true" : "false";
  } else if constexpr (std::is_floating_point_v<T>) {
    if (!std::isfinite(value)) return "null";
    std::ostringstream out;
    out << std::setprecision(15) << value;
    return out.str();
  } else if constexpr (std::is_signed_v<T>) {
    return std::to_string(static_cast<long long>(value));
  } else {
    return std::to_string(static_cast<unsigned long long>(value));
  }
}

template <class T>
std::string mapKey(const T& key) {
  if constexpr (std::is_same_v<T, std::string>) {
    return key;
  } else if constexpr (std::is_same_v<T, char>) {
    return std::string(1, key);
  } else if constexpr (std::is_arithmetic_v<T>) {
    return encodeNumber(key);
  } else {
    std::ostringstream out;
    out << key;
    return out.str();
  }
}

template <class T, class = void>
struct IsStreamable : std::false_type {};
template <class T>
struct IsStreamable<T, std::void_t<decltype(std::declval<std::ostream&>() << std::declval<const T&>())>>
    : std::true_type {};

template <class T>
struct IsSequence : std::false_type {};
template <class T, class A>
struct IsSequence<std::vector<T, A>> : std::true_type {};
template <class T, class A>
struct IsSequence<std::deque<T, A>> : std::true_type {};
template <class T, class A>
struct IsSequence<std::list<T, A>> : std::true_type {};
template <class T, class C, class A>
struct IsSequence<std::set<T, C, A>> : std::true_type {};

template <class T>
struct IsMap : std::false_type {};
template <class K, class V, class C, class A>
struct IsMap<std::map<K, V, C, A>> : std::true_type {};
template <class K, class V, class H, class E, class A>
struct IsMap<std::unordered_map<K, V, H, E, A>> : std::true_type {};

template <class T>
struct IsPair : std::false_type {};
template <class A, class B>
struct IsPair<std::pair<A, B>> : std::true_type {};

/** JSON text for any return value, falling back to its streamed form. */
template <class T>
std::string encode(const T& value) {
  using U = std::decay_t<T>;
  if constexpr (std::is_same_v<U, std::string>) {
    return quote(value);
  } else if constexpr (std::is_same_v<U, char>) {
    return quote(std::string(1, value));
  } else if constexpr (std::is_arithmetic_v<U>) {
    return encodeNumber(value);
  } else if constexpr (IsSequence<U>::value) {
    std::string out = "[";
    bool first = true;
    for (const auto& item : value) {
      if (!first) out += ',';
      first = false;
      out += encode(item);
    }
    return out + ']';
  } else if constexpr (IsPair<U>::value) {
    return "[" + encode(value.first) + "," + encode(value.second) + "]";
  } else if constexpr (IsMap<U>::value) {
    std::string out = "{";
    bool first = true;
    for (const auto& entry : value) {
      if (!first) out += ',';
      first = false;
      out += quote(mapKey(entry.first)) + ':' + encode(entry.second);
    }
    return out + '}';
  } else if constexpr (std::is_same_v<U, ListNode*>) {
    // An absent node is null, the way every other harness spells it; the
    // array form is only for a list that exists, so that a null answer from
    // this language matches a null answer from the rest.
    if (!value) return "null";
    std::string out = "[";
    bool first = true;
    std::set<ListNode*> seen;
    for (ListNode* node = value; node && !seen.count(node); node = node->next) {
      seen.insert(node);
      if (!first) out += ',';
      first = false;
      out += encodeNumber(node->val);
    }
    return out + ']';
  } else if constexpr (std::is_same_v<U, TreeNode*>) {
    if (!value) return "null";
    std::vector<std::string> values;
    std::vector<TreeNode*> queue{value};
    for (size_t head = 0; head < queue.size(); head++) {
      TreeNode* node = queue[head];
      if (!node) {
        values.push_back("null");
        continue;
      }
      values.push_back(encodeNumber(node->val));
      queue.push_back(node->left);
      queue.push_back(node->right);
    }
    while (!values.empty() && values.back() == "null") values.pop_back();
    std::string out = "[";
    for (size_t index = 0; index < values.size(); index++) {
      if (index) out += ',';
      out += values[index];
    }
    return out + ']';
  } else if constexpr (IsStreamable<U>::value) {
    std::ostringstream out;
    out << value;
    return quote(out.str());
  } else {
    return quote("<unserializable>");
  }
}

inline std::string resultJson(const std::string& caseId, bool ok, const std::string& actual,
                              const std::string& error, double durationMs) {
  std::ostringstream out;
  out << "{\"caseId\":" << quote(caseId) << ",\"ok\":" << (ok ? "true" : "false");
  if (ok) {
    out << ",\"actual\":" << quote(actual);
  } else {
    out << ",\"error\":" << quote(error);
  }
  out << ",\"durationMs\":" << durationMs << '}';
  return out.str();
}

}  // namespace __codebro
`;

/** Member-function argument types, so the harness converts each argument to the declared type. */
function traitsSource(functionName: string): string {
  return String.raw`
namespace __codebro {

template <class T>
struct ArgsOf;
template <class R, class C, class... A>
struct ArgsOf<R (C::*)(A...)> {
  using type = std::tuple<A...>;
};
template <class R, class C, class... A>
struct ArgsOf<R (C::*)(A...) const> {
  using type = std::tuple<A...>;
};
template <class R, class C, class... A>
struct ArgsOf<R (C::*)(A...) noexcept> {
  using type = std::tuple<A...>;
};
template <class R, class C, class... A>
struct ArgsOf<R (C::*)(A...) const noexcept> {
  using type = std::tuple<A...>;
};
template <class R, class... A>
struct ArgsOf<R (*)(A...)> {
  using type = std::tuple<A...>;
};

template <class T, class = void>
struct HasMethod : std::false_type {};
template <class T>
struct HasMethod<T, std::void_t<decltype(&T::${functionName})>> : std::true_type {};

}  // namespace __codebro
`;
}

/**
 * The case loop, above the solution: it holds the case data and prints the
 * markers, and calls `__codebro_run` for the part that needs `Solution`.
 */
function mainSource(cases: HarnessCase[]): string {
  return String.raw`
std::string __codebro_run(const __codebro::Value& args);

int main() {
  struct Case {
    const char* id;
    __codebro::Value args;
  };
  const std::vector<Case> cases = {
${caseInitializers(cases)}
  };
  for (const Case& test : cases) {
    std::cout << "__CODEBRO_CASE__" << test.id << std::endl;
    std::cerr << "__CODEBRO_CASE__" << test.id << std::endl;
    const auto started = std::chrono::steady_clock::now();
    // The Clang runtime compiles with exceptions disabled, so a failing case can
    // only be a hard crash; the worker reports the cases that never printed a result.
    const std::string actual = __codebro_run(test.args);
    const double durationMs =
        std::chrono::duration<double, std::milli>(std::chrono::steady_clock::now() - started).count();
    std::cout << "__CODEBRO_RESULT__" << __codebro::resultJson(test.id, true, actual, "", durationMs)
              << std::endl;
  }
  return 0;
}
`;
}

/** The solution-dependent call, below the solution (the debugger's suffix). */
function runSource(functionName: string): string {
  return String.raw`
namespace __codebro {

template <class Args, std::size_t... I>
std::string runCase(Solution& solution, const Value& args, std::index_sequence<I...>) {
  auto converted =
      std::make_tuple(Converter<std::decay_t<std::tuple_element_t<I, Args>>>::convert(args.items[I])...);
  auto call = [&]() -> decltype(auto) {
    return std::apply(
        [&](auto&... values) -> decltype(auto) { return solution.${functionName}(values...); }, converted);
  };
  using Return = decltype(call());
  if constexpr (std::is_void_v<Return>) {
    call();
    return "null";
  } else {
    return encode(call());
  }
}

}  // namespace __codebro

std::string __codebro_run(const __codebro::Value& args) {
  static_assert(__codebro::HasMethod<Solution>::value,
                "Could not find ${functionName} in your code. Define class Solution with a ${functionName} method.");
  using Fn = decltype(&Solution::${functionName});
  using Args = typename __codebro::ArgsOf<Fn>::type;
  Solution solution;
  return __codebro::runCase<Args>(solution, args, std::make_index_sequence<std::tuple_size_v<Args>>{});
}
`;
}

/**
 * Builds the C++ program compiled by the Clang worker: the user's code, then a
 * driver that calls the problem function once per case with arguments converted
 * to the declared parameter types, printing `__CODEBRO_CASE__<id>` and
 * `__CODEBRO_RESULT__<json>` markers around each call.
 */
export function buildCppHarness({ code, functionName, cases }: CppHarnessInput): string {
  const entry = entryName('cpp', functionName);
  // Driver first, then the solution, then the part that needs `Solution`: the
  // editor shows the driver above the solution and hides the trailing call.
  return `${CPP_PRELUDE}${nodeSource(code)}${CPP_SUPPORT}${traitsSource(entry)}${mainSource(cases)}${code}\n${runSource(entry)}`;
}
