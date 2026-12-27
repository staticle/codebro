import { entryName, listNodeArray, renderLiteral, splitTopLevel, treeNodeArray } from '../driver';
import type { HarnessCase } from './protocol';

interface ScalaHarnessInput {
  code: string;
  functionName: string;
  cases: HarnessCase[];
}

/** A per-case record printed by the Scala harness. */
export interface ScalaCaseRecord {
  caseId: string;
  ok: boolean;
  actual?: string;
  error?: string;
  durationMs?: number;
}

/** LeetCode's node classes, for problems that declare ListNode/TreeNode parameters. */
const SCALA_LIST_NODE = String.raw`
class ListNode(var _val: Int = 0) {
  var next: ListNode = null
  def this(_val: Int, _next: ListNode) = { this(_val); this.next = _next }
}
`;

const SCALA_TREE_NODE = String.raw`
class TreeNode(var _val: Int = 0) {
  var left: TreeNode = null
  var right: TreeNode = null
  def this(_val: Int, _left: TreeNode, _right: TreeNode) = { this(_val); this.left = _left; this.right = _right }
}
`;

/** Node classes the user's code does not already declare. */
function nodeSource(code: string): string {
  const listNode = /\bclass\s+ListNode\b/.test(code) ? '' : SCALA_LIST_NODE;
  const treeNode = /\bclass\s+TreeNode\b/.test(code) ? '' : SCALA_TREE_NODE;
  return `${listNode}${treeNode}`;
}

/** Scala source for the driver's helpers; `String.raw` keeps the Scala escapes verbatim. */
const HARNESS_RUNTIME = String.raw`
object __CodebroHarness:
  // _.toList would resolve .toList through this same conversion (an Array has
  // no member of that name), so build the list from the array's concrete
  // members only: length and apply, never an implicit search.
  given [T]: Conversion[Array[T], List[T]] = (a: Array[T]) =>
    (0 until a.length).toList.map((i: Int) => a(i))

  private def __hex(value: Int): String =
    val digits = value.toHexString
    "0" * (4 - digits.length) + digits

  private def __quote(value: String): String =
    val builder = new StringBuilder("\"")
    value.foreach {
      case '"' => builder.append("\\\"")
      case '\\' => builder.append("\\\\")
      case '\n' => builder.append("\\n")
      case '\r' => builder.append("\\r")
      case '\t' => builder.append("\\t")
      case char if char < ' ' => builder.append("\\u").append(__hex(char.toInt))
      case char => builder.append(char)
    }
    builder.append('"').toString

  private def __number(value: Double): String =
    if value.isNaN || value.isInfinite then __quote(value.toString)
    else if value.isWhole && math.abs(value) < 1e15 then value.toLong.toString
    else value.toString

  private def __codebroListNode(values: Array[Int]): ListNode = {
    var head: ListNode = null
    for (index <- values.indices.reverse) {
      head = new ListNode(values(index), head)
    }
    head
  }

  private def __codebroTreeNode(values: Array[Option[Int]]): TreeNode = {
    if (values.isEmpty || values(0).isEmpty) null
    else {
      val root = new TreeNode(values(0).get)
      val queue = scala.collection.mutable.Queue[TreeNode](root)
      var index = 1
      while (queue.nonEmpty && index < values.length) {
        val node = queue.dequeue()
        if (index < values.length) {
          values(index).foreach { value => node.left = new TreeNode(value); queue.enqueue(node.left) }
          index += 1
        }
        if (index < values.length) {
          values(index).foreach { value => node.right = new TreeNode(value); queue.enqueue(node.right) }
          index += 1
        }
      }
      root
    }
  }

  private def __codebroListNodeJson(head: ListNode): String = {
    val values = scala.collection.mutable.ListBuffer[String]()
    val seen = scala.collection.mutable.Set[ListNode]()
    var node = head
    while (node != null && !seen.contains(node)) {
      seen += node
      values += node._val.toString
      node = node.next
    }
    "[" + values.mkString(",") + "]"
  }

  private def __codebroTreeNodeJson(root: TreeNode): String = {
    val values = scala.collection.mutable.ListBuffer[String]()
    val queue = scala.collection.mutable.Queue[TreeNode]()
    queue.enqueue(root)
    while (queue.nonEmpty) {
      val node = queue.dequeue()
      if (node == null) {
        values += "null"
      } else {
        values += node._val.toString
        queue.enqueue(node.left)
        queue.enqueue(node.right)
      }
    }
    while (values.nonEmpty && values.last == "null") {
      values.remove(values.length - 1)
    }
    "[" + values.mkString(",") + "]"
  }

  private def __serialize(value: Any): String = value match
    case null => "null"
    case flag: Boolean => flag.toString
    case number: Int => number.toString
    case number: Long => number.toString
    case number: Double => __number(number)
    case number: Float => __number(number.toDouble)
    case text: String => __quote(text)
    case char: Char => __quote(char.toString)
    case node: ListNode => __codebroListNodeJson(node)
    case node: TreeNode => __codebroTreeNodeJson(node)
    case entries: Map[_, _] =>
      entries.map { case (key, entry) => __quote(key.toString) + ":" + __serialize(entry) }.mkString("{", ",", "}")
    case array: Array[_] => array.map(__serialize).mkString("[", ",", "]")
    case values: Iterable[_] => values.map(__serialize).mkString("[", ",", "]")
    case other => __quote(other.toString)

  private def __run(caseId: String)(body: => Any): Unit =
    println("__CODEBRO_CASE__" + caseId)
    val started = System.nanoTime()
    val (ok, actual, error) =
      try
        (true, __serialize(body), "")
      catch
        case thrown: Throwable => (false, "", thrown.toString)
    val durationMs = (System.nanoTime() - started) / 1000000L
    val payload = List(
      "\"caseId\":" + __quote(caseId),
      "\"ok\":" + ok.toString,
      if ok then "\"actual\":" + __quote(actual) else "\"error\":" + __quote(error),
      "\"durationMs\":" + durationMs.toString,
    ).mkString(",")
    println("__CODEBRO_RESULT__{" + payload + "}")
`;

/** Renders one parsed argument as a Scala expression. */
function scalaLiteral(value: unknown): string {
  if (value === null || value === undefined) return 'null';
  if (typeof value === 'string') return JSON.stringify(value);
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  if (Array.isArray(value)) return `Array(${value.map(scalaLiteral).join(', ')})`;
  const entries = Object.entries(value as Record<string, unknown>);
  return `Map(${entries.map(([key, entry]) => `${JSON.stringify(key)} -> ${scalaLiteral(entry)}`).join(', ')})`;
}

/** A tree literal that keeps the null placeholders: Array[Option[Int]](Some(1), None, ...). */
function scalaTreeLiteral(values: unknown[]): string {
  const items = values.map((item) => (item === null || item === undefined ? 'None' : `Some(${Number(item)})`));
  return `Array[Option[Int]](${items.join(', ')})`;
}

/** Declared types of the user's parameters, in order. */
function signatureTypes(code: string, functionName: string): string[] {
  const escaped = functionName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = new RegExp(`\\bdef\\s+${escaped}\\s*\\(([^)]*)\\)`).exec(code);
  if (!match || !match[1].trim()) return [];
  return splitTopLevel(match[1], ',').map((parameter) => {
    const colon = splitTopLevel(parameter, ':');
    return colon.slice(1).join(':').trim();
  });
}

/** A literal for the declared type: chars stay chars, node types build their classes. */
function typedScalaLiteral(type: string, value: unknown): string {
  const compact = type.replace(/\s+/g, '');
  if (compact === 'Char') return renderLiteral('scala', 'char', value);
  if (compact === 'Long') return `${Math.trunc(Number(value))}L`;
  if (compact === 'ListNode') return `__codebroListNode(${scalaLiteral(listNodeArray(value))})`;
  if (compact === 'TreeNode') return `__codebroTreeNode(${scalaTreeLiteral(treeNodeArray(value))})`;
  for (const wrapper of ['Array', 'List']) {
    if (!compact.startsWith(`${wrapper}[`) || !compact.endsWith(']')) continue;
    const element = compact.slice(wrapper.length + 1, -1);
    const items = Array.isArray(value) ? value : [];
    const rendered = items.map((item) => typedScalaLiteral(element, item)).join(', ');
    return `${wrapper}[${element}](${rendered})`;
  }
  return scalaLiteral(value);
}

/** How the harness reaches the user's solution: a Solution object/class or a top-level def. */
function callTarget(code: string, functionName: string): string {
  if (/\bobject\s+Solution\b/.test(code)) return `Solution.${functionName}`;
  if (/\bclass\s+Solution\b/.test(code)) return `new Solution().${functionName}`;
  return functionName;
}

/**
 * Builds the Scala driver appended after the user's code. `__CodebroHarness` is the
 * entry point: it calls the solution once per case, printing a marker before the call
 * and a JSON record (result or error) after it, so the worker can attribute output.
 */
export function buildScalaHarness({ code, functionName, cases }: ScalaHarnessInput): string {
  const entry = entryName('scala', functionName);
  const target = callTarget(code, entry);
  const types = signatureTypes(code, entry);
  const calls = cases
    .map(
      (testCase) =>
        `    __run(${JSON.stringify(testCase.caseId)}) { ${target}(${testCase.args
          .map((arg, index) => typedScalaLiteral(types[index] ?? '', arg))
          .join(', ')}) }`,
    )
    .join('\n');
  return `${code}\nimport scala.language.implicitConversions\n${nodeSource(code)}\n${HARNESS_RUNTIME}
  def main(args: Array[String]): Unit =
${calls || '    ()'}
`;
}
