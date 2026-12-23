/**
 * Statement-level instrumentation of a JavaScript program.
 *
 * Probes are inserted in front of statements, on the statement's own line, so
 * the instrumented program keeps the source's line numbers (no text edit adds
 * a newline). A probe closes over the live lexical scope: its snapshot thunk
 * reads the bindings visible at that point by reference, and its eval thunk is
 * a direct eval in the same closure, so the debugger can evaluate arbitrary
 * expressions in the stopped frame.
 *
 * The scope analysis walks the TypeScript compiler's JS AST once, in source
 * order, tracking the bindings each scope declares (parameters, `var` hoisted
 * to the function, `let`/`const`/`class` to the block, catch parameters, …).
 * Reads are guarded with try/catch in the emitted thunk, so a binding in its
 * temporal dead zone is skipped instead of breaking the snapshot.
 */
import ts from 'typescript';

/** One probe position in the instrumented program. */
interface ProbeSite {
  id: number;
  /** 1-based line in the instrumented code where the probe sits. */
  line: number;
  /** 1-based column. */
  column: number;
  /** Binding names visible at the probe, innermost scope first. */
  names: string[];
}

interface InstrumentedProgram {
  code: string;
  probes: ProbeSite[];
  /** Lines of the instrumented program (equal to the input's). */
  lineCount: number;
}

interface Edit {
  position: number;
  text: string;
  order: number;
}

interface Scope {
  /** Which function owns this scope; the snapshot only reads the current one. */
  functionId: number;
  isFunction: boolean;
  names: Set<string>;
}

/** Probes never reference `__codebro` on their own line, so it stays one name. */
const RUNTIME = '__codebro';

function probeText(site: ProbeSite): string {
  const reads = site.names
    .map((name) => `try{__s[${JSON.stringify(name)}]=${name}}catch(__e){}`)
    .join('');
  // `this` is worth showing when it is a real receiver (a method's instance),
  // but not when it is the sloppy-mode global or undefined.
  const receiver = 'try{if(this!==void 0&&this!==globalThis)__s["this"]=this}catch(__e){}';
  return `${RUNTIME}.probe(${site.id},()=>{const __s={};${receiver}${reads}return __s},(__x)=>eval(__x));`;
}

class Instrumenter {
  private readonly sourceFile: ts.SourceFile;
  private readonly scopes: Scope[] = [{ functionId: 0, isFunction: true, names: new Set() }];
  private readonly edits: Edit[] = [];
  private readonly probes: ProbeSite[] = [];
  private nextFunctionId = 1;

  constructor(source: string, filename: string) {
    this.sourceFile = ts.createSourceFile(
      filename,
      source,
      ts.ScriptTarget.Latest,
      true,
      ts.ScriptKind.JS,
    );
  }

  run(): InstrumentedProgram {
    this.walkStatements(this.sourceFile.statements);
    const source = this.sourceFile.text;
    const edits = [...this.edits].sort(
      (left, right) => left.position - right.position || left.order - right.order,
    );
    let code = '';
    let cursor = 0;
    for (const edit of edits) {
      code += source.slice(cursor, edit.position) + edit.text;
      cursor = edit.position;
    }
    code += source.slice(cursor);
    return { code, probes: this.probes, lineCount: source.split('\n').length };
  }

  /* ------------------------------ scopes ------------------------------ */

  private get currentFunction(): number {
    return this.scopes[this.scopes.length - 1].functionId;
  }

  private pushScope(isFunction: boolean, functionId = this.currentFunction): void {
    this.scopes.push({ functionId, isFunction, names: new Set() });
  }

  private popScope(): void {
    this.scopes.pop();
  }

  private declare(name: string): void {
    this.scopes[this.scopes.length - 1].names.add(name);
  }

  /** `var` and function declarations belong to the nearest function scope. */
  private declareFunctionScoped(name: string): void {
    for (let index = this.scopes.length - 1; index >= 0; index--) {
      if (this.scopes[index].isFunction) {
        this.scopes[index].names.add(name);
        return;
      }
    }
  }

  private declareBinding(name: ts.BindingName, blockScoped: boolean): void {
    if (ts.isIdentifier(name)) {
      if (blockScoped) this.declare(name.text);
      else this.declareFunctionScoped(name.text);
      return;
    }
    for (const element of name.elements) {
      if (ts.isBindingElement(element)) this.declareBinding(element.name, blockScoped);
    }
  }

  private declareVariableList(list: ts.VariableDeclarationList): void {
    const blockScoped = (list.flags & ts.NodeFlags.BlockScoped) !== 0;
    for (const declaration of list.declarations) {
      this.declareBinding(declaration.name, blockScoped);
      if (declaration.initializer) this.walk(declaration.initializer);
    }
  }

  /** Names readable at this point: the current function's scopes, innermost first. */
  private visibleNames(): string[] {
    const functionId = this.currentFunction;
    const names: string[] = [];
    const seen = new Set<string>();
    for (let index = this.scopes.length - 1; index >= 0; index--) {
      const scope = this.scopes[index];
      if (scope.functionId !== functionId) break;
      for (const name of scope.names) {
        if (seen.has(name)) continue;
        seen.add(name);
        names.push(name);
      }
    }
    return names;
  }

  /* ------------------------------ probes ------------------------------ */

  private positionOf(position: number): { line: number; column: number } {
    const { line, character } = this.sourceFile.getLineAndCharacterOfPosition(position);
    return { line: line + 1, column: character + 1 };
  }

  private newSite(position: number): ProbeSite {
    const { line, column } = this.positionOf(position);
    const site: ProbeSite = { id: this.probes.length, line, column, names: this.visibleNames() };
    this.probes.push(site);
    return site;
  }

  /** A probe before a statement that is already in a statement list. */
  private probe(statement: ts.Statement): void {
    const position = statement.getStart(this.sourceFile);
    const site = this.newSite(position);
    this.edits.push({ position, text: probeText(site), order: this.edits.length });
  }

  private canProbe(statement: ts.Statement): boolean {
    // A function declaration does not execute where it is written, an empty
    // statement has nothing to stop before, and a bare string literal is a
    // directive: probing it would push `"use strict"` out of the prologue and
    // silently change the program's mode.
    return (
      !ts.isFunctionDeclaration(statement) &&
      !ts.isEmptyStatement(statement) &&
      !(ts.isExpressionStatement(statement) && ts.isStringLiteral(statement.expression))
    );
  }

  private walkStatements(statements: readonly ts.Statement[]): void {
    for (const statement of statements) {
      if (this.canProbe(statement)) this.probe(statement);
      this.walk(statement);
    }
  }

  /**
   * A single-statement body (`if (x) y;`, `for (;;) y;`, …) is wrapped in a
   * block so the probe can be inserted without changing what the statement
   * controls.
   */
  private walkBody(statement: ts.Statement): void {
    if (
      ts.isBlock(statement) ||
      ts.isEmptyStatement(statement) ||
      ts.isFunctionDeclaration(statement) ||
      ts.isClassDeclaration(statement)
    ) {
      this.walk(statement);
      return;
    }
    const start = statement.getStart(this.sourceFile);
    const site = this.newSite(start);
    this.edits.push({ position: start, text: `{${probeText(site)}`, order: this.edits.length });
    this.edits.push({ position: statement.getEnd(), text: '}', order: this.edits.length });
    this.walk(statement);
  }

  /* ------------------------------- walk ------------------------------- */

  private walk(node: ts.Node): void {
    if (this.walkFunctionLike(node)) return;
    if (this.walkDeclaration(node)) return;
    if (this.walkScoped(node)) return;
    if (this.walkBranch(node)) return;
    this.forEachChild(node);
  }

  /** Function-like nodes open a new function scope. */
  private walkFunctionLike(node: ts.Node): boolean {
    if (
      ts.isFunctionDeclaration(node) ||
      ts.isFunctionExpression(node) ||
      ts.isArrowFunction(node) ||
      ts.isMethodDeclaration(node) ||
      ts.isConstructorDeclaration(node) ||
      ts.isGetAccessorDeclaration(node) ||
      ts.isSetAccessorDeclaration(node)
    ) {
      this.walkFunction(node);
      return true;
    }
    return false;
  }

  /** Declarations add their bindings to the scope they belong to. */
  private walkDeclaration(node: ts.Node): boolean {
    if (ts.isVariableStatement(node)) {
      this.declareVariableList(node.declarationList);
      return true;
    }
    if (ts.isVariableDeclarationList(node)) {
      this.declareVariableList(node);
      return true;
    }
    if (ts.isClassDeclaration(node)) {
      if (node.name) this.declare(node.name.text);
      this.forEachChild(node);
      return true;
    }
    return false;
  }

  /** Nodes whose statements run in a scope of their own. */
  private walkScoped(node: ts.Node): boolean {
    if (this.walkBlockScoped(node)) return true;
    if (this.walkLoop(node)) return true;
    return false;
  }

  /** Scopes that do not repeat: blocks, catch clauses and switch clauses. */
  private walkBlockScoped(node: ts.Node): boolean {
    if (ts.isBlock(node)) {
      this.pushScope(false);
      this.walkStatements(node.statements);
      this.popScope();
      return true;
    }
    if (ts.isCatchClause(node)) {
      this.pushScope(false);
      if (node.variableDeclaration) this.declareBinding(node.variableDeclaration.name, true);
      if (node.block) this.walk(node.block);
      this.popScope();
      return true;
    }
    if (ts.isSwitchStatement(node)) {
      this.walk(node.expression);
      this.pushScope(false);
      for (const clause of node.caseBlock.clauses) this.walk(clause);
      this.popScope();
      return true;
    }
    if (ts.isCaseClause(node)) {
      this.walk(node.expression);
      this.walkStatements(node.statements);
      return true;
    }
    if (ts.isDefaultClause(node)) {
      this.walkStatements(node.statements);
      return true;
    }
    return false;
  }

  /** Loops own a scope for their header and wrap a single-statement body. */
  private walkLoop(node: ts.Node): boolean {
    if (ts.isForStatement(node)) {
      this.pushScope(false);
      if (node.initializer) this.walk(node.initializer);
      if (node.condition) this.walk(node.condition);
      if (node.incrementor) this.walk(node.incrementor);
      this.walkBody(node.statement);
      this.popScope();
      return true;
    }
    if (ts.isForInStatement(node) || ts.isForOfStatement(node)) {
      this.pushScope(false);
      this.walk(node.initializer);
      this.walk(node.expression);
      this.walkBody(node.statement);
      this.popScope();
      return true;
    }
    if (ts.isWhileStatement(node) || ts.isDoStatement(node)) {
      this.walk(node.expression);
      this.walkBody(node.statement);
      return true;
    }
    return false;
  }

  /** Statements that own a single-statement body get it wrapped for probing. */
  private walkBranch(node: ts.Node): boolean {
    if (ts.isIfStatement(node)) {
      this.walk(node.expression);
      this.walkBody(node.thenStatement);
      if (node.elseStatement) this.walkBody(node.elseStatement);
      return true;
    }
    if (ts.isLabeledStatement(node)) {
      this.walkBody(node.statement);
      return true;
    }
    if (ts.isWithStatement(node)) {
      this.walk(node.expression);
      this.walkBody(node.statement);
      return true;
    }
    return false;
  }

  private walkFunction(node: ts.FunctionLikeDeclaration): void {
    if (ts.isFunctionDeclaration(node) && node.name) this.declare(node.name.text);
    this.pushScope(true, this.nextFunctionId++);
    // A named function expression can call itself by name.
    if (ts.isFunctionExpression(node) && node.name) this.declare(node.name.text);
    for (const parameter of node.parameters) {
      this.declareBinding(parameter.name, true);
      if (parameter.initializer) this.walk(parameter.initializer);
    }
    if (!ts.isArrowFunction(node)) this.declare('arguments');
    if (node.body) {
      if (ts.isBlock(node.body)) {
        this.pushScope(false);
        this.walkStatements(node.body.statements);
        this.popScope();
      } else {
        this.walk(node.body);
      }
    }
    this.popScope();
  }

  private forEachChild(node: ts.Node): void {
    ts.forEachChild(node, (child) => {
      this.walk(child);
    });
  }
}

/** Instruments a JavaScript program for statement-level debugging. */
export function instrumentJavaScript(source: string, filename = 'solution.js'): InstrumentedProgram {
  return new Instrumenter(source, filename).run();
}
