// Minimal .deb writer: an ar archive holding debian-binary, control.tar.gz
// and data.tar.gz. The build scripts only need a plain package of local files,
// so this avoids depending on dpkg-deb being installed on the host.
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { relative, resolve, sep } from 'node:path';
import { gzipSync } from 'node:zlib';

function octal(value, width) {
  return `${value.toString(8).padStart(width - 1, '0')}\0`;
}

/**
 * ustar splits a path longer than the 100-byte name field into a prefix
 * (<= 155 bytes) and a name (<= 100 bytes) on a directory boundary.
 */
function splitName(name) {
  if (Buffer.byteLength(name) <= 100) return ['', name];
  const parts = name.split('/');
  for (let i = parts.length - 1; i > 0; i -= 1) {
    const base = parts.slice(i).join('/');
    const prefix = parts.slice(0, i).join('/');
    if (Buffer.byteLength(base) <= 100 && Buffer.byteLength(prefix) <= 155) {
      return [prefix, base];
    }
  }
  throw new Error(`tar entry name is too long for ustar: ${name}`);
}

/** One ustar header; the checksum is computed with its field blanked. */
function tarHeader({ name, mode, size, type }) {
  const header = Buffer.alloc(512);
  const [prefix, base] = splitName(name);
  header.write(base, 0, 100, 'utf8');
  header.write(octal(mode, 8), 100);
  header.write(octal(0, 8), 108);
  header.write(octal(0, 8), 116);
  header.write(octal(size, 12), 124);
  header.write(octal(0, 12), 136);
  header.write('        ', 148);
  header.write(type, 156);
  header.write('ustar\0', 257);
  header.write('00', 263);
  header.write(prefix, 345, 155, 'utf8');
  let checksum = 0;
  for (const byte of header) checksum += byte;
  header.write(`${checksum.toString(8).padStart(6, '0')}\0 `, 148);
  return header;
}

function pad512(buffer) {
  const remainder = buffer.length % 512;
  return remainder === 0 ? buffer : Buffer.concat([buffer, Buffer.alloc(512 - remainder)]);
}

/** A ustar archive of {name, mode, data} entries; directories have no data. */
function tar(entries) {
  const parts = [];
  for (const entry of entries) {
    parts.push(
      tarHeader({
        name: entry.name,
        mode: entry.mode,
        size: entry.data?.length ?? 0,
        type: entry.data ? '0' : '5',
      }),
    );
    if (entry.data) parts.push(pad512(entry.data));
  }
  parts.push(Buffer.alloc(1024));
  return Buffer.concat(parts);
}

/** Every file and directory under root, as tar entries with a `./` prefix. */
function collect(root) {
  const entries = [];
  const visit = (dir) => {
    for (const name of readdirSync(dir).sort()) {
      const full = resolve(dir, name);
      const rel = relative(root, full).split(sep).join('/');
      const stat = statSync(full);
      if (stat.isDirectory()) {
        entries.push({ name: `./${rel}/`, mode: stat.mode & 0o777 });
        visit(full);
      } else {
        entries.push({ name: `./${rel}`, mode: stat.mode & 0o777, data: readFileSync(full) });
      }
    }
  };
  visit(root);
  return entries;
}

function arMember(name, data) {
  const header = Buffer.alloc(60, 0x20);
  header.write(name, 0, 16);
  header.write('0', 16);
  header.write('0', 28);
  header.write('0', 34);
  header.write('100644', 40);
  header.write(String(data.length), 48);
  header.write('`\n', 58);
  const body = data.length % 2 ? Buffer.concat([data, Buffer.from('\n')]) : data;
  return Buffer.concat([header, body]);
}

/**
 * Writes a .deb for the files under `root` (the package's file system tree)
 * with the given control file text.
 */
export function buildDeb({ root, control, out }) {
  const controlTar = gzipSync(
    tar([{ name: './control', mode: 0o644, data: Buffer.from(control) }]),
  );
  const dataTar = gzipSync(tar(collect(root)));
  writeFileSync(
    out,
    Buffer.concat([
      Buffer.from('!<arch>\n'),
      arMember('debian-binary', Buffer.from('2.0\n')),
      arMember('control.tar.gz', controlTar),
      arMember('data.tar.gz', dataTar),
    ]),
  );
}
