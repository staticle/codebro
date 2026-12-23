/**
 * Renders the Erlang external term format values the AtomVM debugger hook
 * serializes into human-readable text for DAP variables.
 *
 * AtomVM writes values with its own ETF encoder (`external_term.c`), so only
 * the tags it emits are handled; anything else renders as a tag placeholder
 * instead of failing the whole inspection request.
 */

const TAG_NAMES: Record<number, string> = {
  70: 'float',
  97: 'integer',
  98: 'integer',
  100: 'atom',
  104: 'tuple',
  105: 'tuple',
  106: 'nil',
  107: 'string',
  108: 'list',
  109: 'binary',
  110: 'big',
  111: 'big',
  112: 'fun',
  113: 'fun',
  115: 'atom',
  116: 'map',
  118: 'atom',
  119: 'atom',
};

/** Decodes a hex string of ETF bytes into a term and formats it. */
export function formatExternalTerm(hex: string): string {
  if (!hex) return '<empty>';
  if (hex.endsWith('...')) return `${hex.slice(0, -3)}…`;
  const bytes = new Uint8Array(hex.length / 2);
  for (let index = 0; index < bytes.length; index += 1) {
    bytes[index] = Number.parseInt(hex.slice(index * 2, index * 2 + 2), 16);
  }
  const reader = new EtfReader(bytes);
  try {
    if (reader.readByte() !== 131) throw new Error('missing external term tag');
    return reader.readTerm(0);
  } catch {
    return `<undecodable ${hex.slice(0, 32)}>`;
  }
}

const MAX_DEPTH = 12;
const MAX_ELEMENTS = 100;

class EtfReader {
  private offset = 0;

  constructor(private readonly bytes: Uint8Array) {}

  readByte(): number {
    if (this.offset >= this.bytes.length) throw new Error('unexpected end of term');
    const byte = this.bytes[this.offset];
    this.offset += 1;
    return byte;
  }

  readU16(): number {
    return (this.readByte() << 8) | this.readByte();
  }

  readU32(): number {
    return (
      ((this.readByte() << 24) | (this.readByte() << 16) | (this.readByte() << 8) | this.readByte()) >>>
      0
    );
  }

  private readBytes(length: number): Uint8Array {
    const slice = this.bytes.subarray(this.offset, this.offset + length);
    if (slice.length !== length) throw new Error('unexpected end of term');
    this.offset += length;
    return slice;
  }

  private readText(length: number): string {
    return new TextDecoder().decode(this.readBytes(length));
  }

  private readLatin1(length: number): string {
    let text = '';
    for (const byte of this.readBytes(length)) text += String.fromCharCode(byte);
    return text;
  }

  private readFloat(): number {
    const view = new DataView(this.bytes.buffer, this.bytes.byteOffset + this.offset, 8);
    this.offset += 8;
    return view.getFloat64(0, false);
  }

  private readBig(digits: number): string {
    const sign = this.readByte();
    let value = 0n;
    for (let index = 0; index < digits; index += 1) {
      value |= BigInt(this.readByte()) << BigInt(8 * index);
    }
    return (sign === 1 ? -value : value).toString();
  }

  private readTuple(arity: number, depth: number): string {
    const elements: string[] = [];
    for (let index = 0; index < arity && index < MAX_ELEMENTS; index += 1) {
      elements.push(this.readTerm(depth + 1));
    }
    const suffix = arity > MAX_ELEMENTS ? ', …' : '';
    return `{${elements.join(', ')}${suffix}}`;
  }

  private readList(length: number, depth: number): string {
    const elements: string[] = [];
    for (let index = 0; index < length && index < MAX_ELEMENTS; index += 1) {
      elements.push(this.readTerm(depth + 1));
    }
    const tail = this.readTerm(depth + 1);
    const suffix = length > MAX_ELEMENTS ? ', …' : '';
    if (tail === '[]') return `[${elements.join(', ')}${suffix}]`;
    return `[${elements.join(', ')}${suffix} | ${tail}]`;
  }

  private readMap(size: number, depth: number): string {
    const entries: string[] = [];
    for (let index = 0; index < size && index < MAX_ELEMENTS; index += 1) {
      const key = this.readTerm(depth + 1);
      const value = this.readTerm(depth + 1);
      entries.push(`${key} => ${value}`);
    }
    const suffix = size > MAX_ELEMENTS ? ', …' : '';
    return `%{${entries.join(', ')}${suffix}}`;
  }

  /** One reader per supported tag, so readTerm stays a small dispatch. */
  private readonly readers: Record<number, (depth: number) => string> = {
    70: () => String(this.readFloat()),
    97: () => String(this.readByte()),
    98: () => {
      const value = this.readU32();
      return String(value > 0x7fffffff ? value - 0x100000000 : value);
    },
    100: () => this.atom(this.readLatin1(this.readU16())),
    104: (depth) => this.readTuple(this.readByte(), depth),
    105: (depth) => this.readTuple(this.readU32(), depth),
    106: () => '[]',
    107: () => JSON.stringify(this.readLatin1(this.readU16())),
    108: (depth) => this.readList(this.readU32(), depth),
    109: () => this.readBinary(),
    110: () => this.readBig(this.readU32()),
    111: () => this.readBig(this.readByte()),
    112: (depth) => this.readNewFun(depth),
    113: (depth) => this.readExportFun(depth),
    115: () => this.atom(this.readText(this.readByte())),
    116: (depth) => this.readMap(this.readU32(), depth),
    118: () => this.atom(this.readText(this.readU16())),
    119: () => this.atom(this.readLatin1(this.readByte())),
  };

  readTerm(depth: number): string {
    if (depth > MAX_DEPTH) throw new Error('term is too deep');
    const tag = this.readByte();
    const reader = this.readers[tag];
    if (!reader) throw new Error(`unsupported external term tag ${TAG_NAMES[tag] ?? tag}`);
    return reader(depth);
  }

  private readBinary(): string {
    const binary = this.readBytes(this.readU32());
    const text = new TextDecoder().decode(binary);
    return /^[\x20-\x7e\s]*$/.test(text)
      ? JSON.stringify(text)
      : `<<${Array.from(binary).join(', ')}>>`;
  }

  private atom(name: string): string {
    if (name === 'true' || name === 'false' || name === 'nil') return name;
    if (name.startsWith('Elixir.')) return name.slice('Elixir.'.length);
    return `:${name}`;
  }

  private readNewFun(depth: number): string {
    const arity = this.readByte();
    this.readBytes(16); // uniq
    const index = this.readU32();
    const numFree = this.readU32();
    const module = this.readTerm(depth + 1);
    this.readTerm(depth + 1); // old index
    this.readTerm(depth + 1); // old uniq
    this.readTerm(depth + 1); // pid
    const free: string[] = [];
    for (let i = 0; i < numFree && i < MAX_ELEMENTS; i += 1) free.push(this.readTerm(depth + 1));
    return `#Function<${index}/${arity} in ${module}${free.length ? ` (${free.join(', ')})` : ''}>`;
  }

  private readExportFun(depth: number): string {
    const module = this.readTerm(depth + 1);
    const fun = this.readTerm(depth + 1);
    const arity = this.readTerm(depth + 1);
    return `&${module}.${fun}/${arity}`;
  }
}
