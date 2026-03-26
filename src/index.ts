#!/usr/bin/env node

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import type { TIBCOAdapter, TIBCOProduct } from './adapters/base.js';
import { MockAdapter } from './adapters/mock.js';
import { EMSAdapter } from './adapters/ems.js';
import { FTLAdapter } from './adapters/ftl.js';
import { RVAdapter } from './adapters/rv.js';

let adapter: TIBCOAdapter | null = null;

function getAdapter(): TIBCOAdapter {
  if (!adapter) throw new Error('Not connected. Call connect first.');
  return adapter;
}

function createAdapter(product: TIBCOProduct): TIBCOAdapter {
  const useMock = process.env.TIBCO_MOCK === 'true';
  switch (product) {
    case 'ems': return useMock ? new MockAdapter('ems') : new EMSAdapter();
    case 'ftl': return useMock ? new MockAdapter('ftl') : new FTLAdapter();
    case 'rv':  return useMock ? new MockAdapter('rv')  : new RVAdapter();
  }
}

function text(msg: string) {
  return { content: [{ type: 'text' as const, text: msg }] };
}

const server = new McpServer({
  name: 'tibco-mcp',
  version: '1.0.0',
});

// ── Tools ──────────────────────────────────────────────────────────────

server.tool('connect', 'Connect to a TIBCO broker (EMS, FTL, or Rendezvous)',
  {
    product: z.enum(['ems', 'ftl', 'rv']).describe('TIBCO product type'),
    host: z.string().describe('Broker hostname'),
    port: z.number().default(7222).describe('Broker port'),
    username: z.string().optional(),
    password: z.string().optional(),
  },
  async ({ product, host, port, username, password }) => {
    if (adapter) await adapter.disconnect();
    adapter = createAdapter(product);
    await adapter.connect({ product, host, port, username, password });
    return text(`Connected to ${product.toUpperCase()} at ${host}:${port}`);
  }
);

server.tool('disconnect', 'Disconnect from the TIBCO broker',
  async () => {
    const a = getAdapter();
    const status = await a.getStatus();
    await a.disconnect();
    adapter = null;
    return text(`Disconnected from ${status.product.toUpperCase()} at ${status.host}:${status.port}`);
  }
);

server.tool('send_message', 'Send a message to a queue or topic',
  {
    destination: z.string().describe('Queue name or topic: prefixed destination'),
    body: z.string().describe('Message body'),
    properties: z.record(z.string(), z.string()).optional().describe('Message properties'),
    replyTo: z.string().optional(),
    type: z.string().optional(),
    priority: z.number().min(0).max(9).optional(),
  },
  async ({ destination, body, properties, replyTo, type, priority }) => {
    const a = getAdapter();
    const msgId = await a.sendMessage({
      destination, body,
      properties: properties as Record<string, string> | undefined,
      replyTo, type, priority,
    });
    return text(`Message sent. ID: ${msgId}`);
  }
);

server.tool('receive_message', 'Receive a message from a queue',
  {
    queue: z.string().describe('Queue name'),
    timeout: z.number().optional().describe('Timeout in seconds'),
  },
  async ({ queue, timeout }) => {
    const a = getAdapter();
    const msg = await a.receiveMessage(queue, { timeout });
    if (!msg) return text('No message available.');
    return text(JSON.stringify(msg, null, 2));
  }
);

server.tool('browse_queue', 'Browse messages in a queue without removing them',
  {
    queue: z.string().describe('Queue name'),
    maxMessages: z.number().optional(),
  },
  async ({ queue, maxMessages }) => {
    const a = getAdapter();
    const msgs = await a.browseQueue(queue, { maxMessages });
    if (msgs.length === 0) return text('Queue is empty.');
    return text(JSON.stringify(msgs, null, 2));
  }
);

server.tool('list_queues', 'List all queues on the broker',
  async () => {
    const a = getAdapter();
    const queues = await a.listQueues();
    return text(JSON.stringify(queues, null, 2));
  }
);

server.tool('list_topics', 'List all topics on the broker',
  async () => {
    const a = getAdapter();
    const topics = await a.listTopics();
    return text(JSON.stringify(topics, null, 2));
  }
);

server.tool('get_status', 'Get connection and broker status',
  async () => {
    const a = getAdapter();
    const status = await a.getStatus();
    return text(JSON.stringify(status, null, 2));
  }
);

server.tool('create_queue', 'Create a queue (EMS only)',
  { name: z.string() },
  async ({ name }) => {
    const a = getAdapter();
    if (!a.createQueue) throw new Error('create_queue not supported by this adapter');
    await a.createQueue(name);
    return text(`Queue "${name}" created.`);
  }
);

server.tool('create_topic', 'Create a topic (EMS only)',
  { name: z.string() },
  async ({ name }) => {
    const a = getAdapter();
    if (!a.createTopic) throw new Error('create_topic not supported by this adapter');
    await a.createTopic(name);
    return text(`Topic "${name}" created.`);
  }
);

server.tool('delete_queue', 'Delete a queue (EMS only)',
  { name: z.string() },
  async ({ name }) => {
    const a = getAdapter();
    if (!a.deleteQueue) throw new Error('delete_queue not supported by this adapter');
    await a.deleteQueue(name);
    return text(`Queue "${name}" deleted.`);
  }
);

server.tool('purge_queue', 'Purge all messages from a queue (EMS only)',
  { name: z.string() },
  async ({ name }) => {
    const a = getAdapter();
    if (!a.purgeQueue) throw new Error('purge_queue not supported by this adapter');
    await a.purgeQueue(name);
    return text(`Queue "${name}" purged.`);
  }
);

server.tool('ftl_realm_status', 'Get FTL Realm status (FTL only)',
  async () => {
    const a = getAdapter();
    if (!a.getRealmStatus) throw new Error('ftl_realm_status not supported by this adapter');
    const status = await a.getRealmStatus();
    return text(JSON.stringify(status, null, 2));
  }
);

server.tool('rv_send', 'Publish a message to a Rendezvous subject (RV only)',
  { subject: z.string(), body: z.string() },
  async ({ subject, body }) => {
    const a = getAdapter();
    if (!a.rvSend) throw new Error('rv_send not supported by this adapter');
    await a.rvSend(subject, body);
    return text(`Published to RV subject "${subject}".`);
  }
);

server.tool('rv_listen', 'Listen for messages on a Rendezvous subject (RV only)',
  { subject: z.string() },
  async ({ subject }) => {
    const a = getAdapter();
    if (!a.rvListen) throw new Error('rv_listen not supported by this adapter');
    const received: unknown[] = [];
    await a.rvListen(subject, (msg) => received.push(msg));
    return text(`Listening on "${subject}". Messages: ${JSON.stringify(received, null, 2)}`);
  }
);

// ── Start ──────────────────────────────────────────────────────────────

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err) => {
  console.error('Fatal:', err);
  process.exit(1);
});
