# randomstr-mcp

[![npm](https://img.shields.io/npm/v/@mukundakatta/randomstr-mcp.svg)](https://www.npmjs.com/package/@mukundakatta/randomstr-mcp)
[![mcp](https://img.shields.io/badge/protocol-MCP-blue.svg)](https://modelcontextprotocol.io)

MCP server: generate cryptographically random strings — hex, alphanumeric,
URL-safe, base64, or any custom alphabet you supply. Uniform distribution
via rejection sampling on `crypto.randomBytes`.

## Tool

### `generate`

```json
{ "length": 32, "alphabet": "urlsafe" }
```

→ `{ "value": "8Z9-fX3wYpQk4vN7tM2aJ_rD5bH1nL_e" }`

| alphabet       | pool                                              |
|----------------|---------------------------------------------------|
| `hex`          | `0-9a-f`                                          |
| `alphanumeric` | `A-Za-z0-9`                                       |
| `alpha`        | `A-Za-z`                                          |
| `numeric`      | `0-9`                                             |
| `urlsafe`      | `A-Za-z0-9-_` (no `+/=`)                          |
| `base64`       | standard base64 alphabet                          |
| `custom`       | provide your own via `custom: "ABC..."`           |

## Configure

```json
{ "mcpServers": { "randomstr": { "command": "npx", "args": ["-y", "@mukundakatta/randomstr-mcp"] } } }
```

## License

MIT.
