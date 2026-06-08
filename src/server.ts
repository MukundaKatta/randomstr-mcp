#!/usr/bin/env node
/**
 * randomstr MCP server. One tool: `generate`.
 *
 * Cryptographically random strings in one of several alphabets, or any
 * custom alphabet the caller supplies. Backed by `crypto.randomBytes` with
 * rejection sampling for uniform distribution.
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { randomBytes } from 'node:crypto';

const VERSION = '0.1.0';

export type Alphabet = 'hex' | 'alphanumeric' | 'alpha' | 'numeric' | 'urlsafe' | 'base64' | 'custom';

const ALPHABETS: Record<Exclude<Alphabet, 'custom'>, string> = {
  hex: '0123456789abcdef',
  alphanumeric: 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789',
  alpha: 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ',
  numeric: '0123456789',
  urlsafe: 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-_',
  base64: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/',
};

/** Pick `n` characters uniformly from `pool` using rejection sampling. */
export function pickFrom(pool: string, n: number): string {
  if (pool.length === 0) throw new Error('empty alphabet');
  if (pool.length > 256) throw new Error('alphabet must be <= 256 chars (we use 8-bit samples)');
  const max = 256 - (256 % pool.length);
  const out: string[] = [];
  let buf = randomBytes(Math.max(n * 2, 16));
  let idx = 0;
  while (out.length < n) {
    if (idx >= buf.length) {
      buf = randomBytes(Math.max(n * 2, 16));
      idx = 0;
    }
    const b = buf[idx++];
    if (b >= max) continue;
    out.push(pool[b % pool.length]);
  }
  return out.join('');
}

export function generate(opts: {
  length: number;
  alphabet?: Alphabet;
  custom?: string;
}): string {
  if (!Number.isInteger(opts.length)) throw new Error('length must be an integer');
  if (opts.length < 1 || opts.length > 1024) throw new Error('length must be in [1, 1024]');
  const choice = opts.alphabet ?? 'alphanumeric';
  let pool: string;
  if (choice === 'custom') {
    if (!opts.custom || opts.custom.length === 0) throw new Error('custom alphabet required');
    pool = opts.custom;
  } else {
    pool = ALPHABETS[choice];
  }
  return pickFrom(pool, opts.length);
}

const server = new Server({ name: 'randomstr', version: VERSION }, { capabilities: { tools: {} } });

const TOOLS = [
  {
    name: 'generate',
    description:
      'Generate a cryptographically random string. alphabet: hex, alphanumeric, alpha, numeric, urlsafe, base64, custom.',
    inputSchema: {
      type: 'object',
      properties: {
        length: { type: 'integer', minimum: 1, maximum: 1024 },
        alphabet: {
          type: 'string',
          enum: ['hex', 'alphanumeric', 'alpha', 'numeric', 'urlsafe', 'base64', 'custom'],
          default: 'alphanumeric',
        },
        custom: { type: 'string', description: 'Required when alphabet=custom.' },
      },
      required: ['length'],
    },
  },
] as const;

server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools: TOOLS }));

server.setRequestHandler(CallToolRequestSchema, async (req) => {
  const { name, arguments: args } = req.params;
  try {
    if (name !== 'generate') return errorResult('unknown tool: ' + name);
    const a = args as unknown as { length: number; alphabet?: Alphabet; custom?: string };
    return jsonResult({ value: generate(a) });
  } catch (err) {
    return errorResult('randomstr failed: ' + (err as Error).message);
  }
});

function jsonResult(value: unknown) {
  return { content: [{ type: 'text', text: JSON.stringify(value, null, 2) }] };
}
function errorResult(message: string) {
  return { isError: true, content: [{ type: 'text', text: message }] };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  process.stderr.write(`randomstr MCP server v${VERSION} ready on stdio\n`);
}
