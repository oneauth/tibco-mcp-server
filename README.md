# TIBCO MCP Server

MCP server for managing TIBCO EMS, FTL, and Rendezvous messaging systems from Claude Code or any MCP client.

## Features

- **15 tools** covering connect, messaging, queue/topic management, and status
- Adapter pattern: EMS, FTL, RV each have their own adapter
- **Mock mode** (`TIBCO_MOCK=true`) for development without TIBCO libraries
- stdio transport — works with any MCP client

## Installation

```bash
npm install -g tibco-mcp
```

Or use directly with npx:

```bash
npx tibco-mcp
```

## Setup with Claude Code

```bash
claude mcp add tibco -- npx tibco-mcp
```

Or with mock mode for development:

```bash
claude mcp add tibco -- TIBCO_MOCK=true npx tibco-mcp
```

## Environment Variables

| Variable | Description | Default |
|---|---|---|
| `TIBCO_MOCK` | Enable mock mode (no real TIBCO connection) | `false` |
| `TIBCO_HOST` | Default broker host | — |
| `TIBCO_PORT` | Default broker port | `7222` |
| `TIBCO_USER` | Default username | — |
| `TIBCO_PASSWORD` | Default password | — |

## Tools

### Common
| Tool | Description |
|---|---|
| `connect` | Connect to EMS/FTL/RV broker |
| `disconnect` | Disconnect from broker |
| `send_message` | Send message to queue/topic |
| `receive_message` | Receive from queue |
| `browse_queue` | Browse queue without removing |
| `list_queues` | List queues |
| `list_topics` | List topics |
| `get_status` | Connection/broker status |

### EMS Only
| Tool | Description |
|---|---|
| `create_queue` | Create a queue |
| `create_topic` | Create a topic |
| `delete_queue` | Delete a queue |
| `purge_queue` | Purge queue messages |

### FTL Only
| Tool | Description |
|---|---|
| `ftl_realm_status` | Realm status |

### RV Only
| Tool | Description |
|---|---|
| `rv_send` | Publish to RV subject |
| `rv_listen` | Listen on RV subject |

## Quick Example (Mock Mode)

```
> connect to EMS at localhost:7222
> create_queue "test.queue"
> send_message to "test.queue" with body "Hello TIBCO"
> browse_queue "test.queue"
> receive_message from "test.queue"
> get_status
> disconnect
```

## Development

```bash
npm install
npm run build
TIBCO_MOCK=true node dist/index.js
```

## Architecture

```
src/
  index.ts          — MCP server entry point (tools registration)
  adapters/
    base.ts         — TIBCOAdapter interface & types
    mock.ts         — MockAdapter (in-memory simulation)
    ems.ts          — EMS adapter (extends MockAdapter)
    ftl.ts          — FTL adapter (extends MockAdapter)
    rv.ts           — RV adapter (extends MockAdapter)
```

## License

MIT
