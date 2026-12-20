#!/usr/bin/env node
/**
 * Minimal text WebSocket client for codebro's in-guest debug adapters.
 *
 * The guest has no npm packages, only the node runtime, and both the V8
 * inspector and the Dart VM service speak JSON-RPC over a text WebSocket. This
 * module implements just the client side: the HTTP upgrade, masking, ping and
 * close handling, and fragmented messages.
 */
'use strict';

const crypto = require('node:crypto');
const http = require('node:http');

/** Decodes one frame from the front of the buffer, or null when incomplete. */
function decodeFrame(buffer) {
  if (buffer.length < 2) return null;
  const first = buffer[0];
  const second = buffer[1];
  const fin = (first & 0x80) !== 0;
  const opcode = first & 0x0f;
  const masked = (second & 0x80) !== 0;
  let length = second & 0x7f;
  let offset = 2;
  if (length === 126) {
    if (buffer.length < 4) return null;
    length = buffer.readUInt16BE(2);
    offset = 4;
  } else if (length === 127) {
    if (buffer.length < 10) return null;
    length = Number(buffer.readBigUInt64BE(2));
    offset = 10;
  }
  const maskLength = masked ? 4 : 0;
  if (buffer.length < offset + maskLength + length) return null;
  const mask = masked ? buffer.subarray(offset, offset + 4) : null;
  offset += maskLength;
  const payload = Buffer.from(buffer.subarray(offset, offset + length));
  if (mask) {
    for (let i = 0; i < payload.length; i += 1) payload[i] ^= mask[i % 4];
  }
  return { fin, opcode, payload, size: offset + length };
}

/** Encodes one masked client-to-server frame. */
function encodeFrame(opcode, payload) {
  const mask = crypto.randomBytes(4);
  const header = frameHeader(payload.length, opcode);
  const masked = Buffer.alloc(payload.length);
  for (let i = 0; i < payload.length; i += 1) masked[i] = payload[i] ^ mask[i % 4];
  return Buffer.concat([header, mask, masked]);
}

function frameHeader(length, opcode) {
  if (length < 126) {
    const header = Buffer.alloc(2);
    header[0] = 0x80 | opcode;
    header[1] = 0x80 | length;
    return header;
  }
  if (length < 65536) {
    const header = Buffer.alloc(4);
    header[0] = 0x80 | opcode;
    header[1] = 0x80 | 126;
    header.writeUInt16BE(length, 2);
    return header;
  }
  const header = Buffer.alloc(10);
  header[0] = 0x80 | opcode;
  header[1] = 0x80 | 127;
  header.writeBigUInt64BE(BigInt(length), 2);
  return header;
}

/** Minimal text WebSocket connection: enough for the inspector and VM service. */
class WebSocketConnection {
  constructor(socket, head) {
    this.socket = socket;
    this.buffer = head && head.length > 0 ? Buffer.from(head) : Buffer.alloc(0);
    this.fragments = [];
    this.closed = false;
    this.onmessage = () => {};
    this.onclose = () => {};
    socket.on('data', (chunk) => {
      this.buffer = Buffer.concat([this.buffer, chunk]);
      this.drain();
    });
    socket.on('close', () => this.close());
    socket.on('error', () => this.close());
  }

  send(text) {
    if (this.closed) return;
    this.socket.write(encodeFrame(0x1, Buffer.from(text)));
  }

  close() {
    if (this.closed) return;
    this.closed = true;
    try {
      this.socket.destroy();
    } catch {
      // already gone
    }
    this.onclose();
  }

  drain() {
    for (;;) {
      const frame = decodeFrame(this.buffer);
      if (!frame) return;
      this.buffer = this.buffer.subarray(frame.size);
      this.handleFrame(frame);
    }
  }

  handleFrame(frame) {
    if (frame.opcode === 0x8) {
      this.close();
      return;
    }
    if (frame.opcode === 0x9) {
      this.socket.write(encodeFrame(0xa, frame.payload));
      return;
    }
    if (frame.opcode === 0xa) return;
    if (frame.opcode === 0x0) this.fragments.push(frame.payload);
    else this.fragments = [frame.payload];
    if (!frame.fin) return;
    const text = Buffer.concat(this.fragments).toString('utf8');
    this.fragments = [];
    this.onmessage(text);
  }
}

/** Opens a WebSocket endpoint with the HTTP upgrade handshake. */
function connectWebSocket(url) {
  return new Promise((resolve, reject) => {
    const parsed = new URL(url);
    const request = http.request({
      host: parsed.hostname,
      port: parsed.port || 80,
      path: `${parsed.pathname}${parsed.search}`,
      headers: {
        Connection: 'Upgrade',
        Upgrade: 'websocket',
        'Sec-WebSocket-Key': crypto.randomBytes(16).toString('base64'),
        'Sec-WebSocket-Version': '13',
      },
    });
    request.on('upgrade', (response, socket, head) => {
      resolve(new WebSocketConnection(socket, head));
    });
    request.on('response', (response) => {
      reject(new Error(`The WebSocket endpoint was refused (${response.statusCode})`));
    });
    request.on('error', reject);
    request.end();
  });
}

module.exports = { WebSocketConnection, connectWebSocket };
