# @tokenring-ai/cli-opentui

A comprehensive command-line interface for interacting with TokenRing AI agents using OpenTUI. This package provides an interactive terminal experience for managing AI agents, executing commands, and handling human interface requests.

## Overview

The `@tokenring-ai/cli-opentui` package serves as an OpenTUI-based CLI entry point for the TokenRing AI system. It enables users to:

- **Agent Management**: Select from running agents or create new ones
- **Interactive Chat**: Communicate with AI agents through a terminal interface
- **Built-in Commands**: Execute slash-prefixed commands like `/exit`, `/quit`
- **Human Interface Requests**: Handle confirmations, selections, password prompts, and more
- **Keyboard Shortcuts**: Use Ctrl-C for quick actions and navigation
- **Real-time Events**: Stream agent outputs (chat, reasoning, system messages)

## Installation

This package is part of the TokenRing AI monorepo. To install and use:

```bash
# Install dependencies
bun install

# Build the package
bun run build

# Run tests
bun test
```

### Dependencies

- **Core**: `@tokenring-ai/agent`, `@tokenring-ai/app`, `@tokenring-ai/utility`
- **OpenTUI**: `@opentui/core`, `@opentui/react`
- **Utilities**: `open`
- **Development**: `typescript`, `vitest`

## Usage

### Basic Usage

```typescript
import TokenRingApp from "@tokenring-ai/app";
import cliPlugin from "@tokenring-ai/cli-opentui";

// Create and configure the app
const app = new TokenRingApp();
app.install(cliPlugin);

// Start the CLI
await app.start();
```

### Plugin Integration

The CLI is designed as a TokenRing plugin that integrates seamlessly with the main application:

```typescript
export default {
  name: "@tokenring-ai/cli-opentui",
  version: "0.2.0", 
  description: "OpenTUI-based CLI for TokenRing apps",
  install(app: TokenRingApp) {
    app.waitForService(AgentCommandService, agentCommandService =>
      agentCommandService.addAgentCommands(chatCommands)
    );
    const config = app.getConfigSlice('opentuiCLI', OpenTUICLIConfigSchema);
    app.addServices(new AgentOpenTUICLI(app, config));
  },
} as TokenRingPlugin;
```

## Configuration

### CLI Configuration Schema

```typescript
export const OpenTUICLIConfigSchema = z.object({
  bannerNarrow: z.string(),
  bannerWide: z.string(),
  bannerCompact: z.string(),
  bannerColor: z.string().optional().default("cyan"),
});
```

### Configuration Options

- **bannerNarrow**: Narrow banner text
- **bannerWide**: Wide banner text displayed on startup
- **bannerCompact**: Compact banner for chat screens
- **bannerColor**: Color for the banner (OpenTUI color names)

## Core Features

### Agent Selection & Management

- Connect to existing running agents
- Create new agents of various types
- Switch between running agents
- Exit or detach from agents

### Interactive Commands

| Command | Description | Usage |
|---------|-------------|-------|
| `/exit` | Exit current agent | `/exit` |
| `/quit` | Quit current agent | `/quit` |

### Keyboard Shortcuts

**General:**
- `↑/↓` - Navigate command history
- `Esc` - Cancel current operation
- `Ctrl-C` - Exit or abort current operation

### Human Interface Requests

The CLI handles various types of human interface requests:

- **Ask**: Multi-line text input
- **Confirm**: Yes/no prompts
- **Selection**: Single choice from list
- **Multiple Selection**: Choose multiple items
- **Tree Selection**: Navigate hierarchical structures
- **Password**: Secure input prompts
- **Open Web Page**: Launch URLs in browser

## API Reference

### AgentOpenTUICLI

Main service class implementing the CLI functionality.

```typescript
export default class AgentOpenTUICLI implements TokenRingService {
  constructor(app: TokenRingApp, config: z.infer<typeof OpenTUICLIConfigSchema>)
  async run(): Promise<void>
}
```

## Package Structure

```
pkg/cli-opentui/
├── index.ts                 # Main entry point and plugin definition
├── AgentOpenTUICLI.ts       # Core CLI service implementation
├── AgentCLI.tsx             # Main CLI component
├── chatCommands.ts          # Command exports
├── commands/                # Individual command implementations
│   ├── exit.ts
│   └── quit.ts
├── components/              # Reusable UI components
│   └── CommandInput.tsx
├── hooks/                   # React hooks
│   ├── useAgentEvents.ts
│   └── useOutputBlocks.tsx
├── screens/                 # Screen components
│   ├── AgentChatScreen.tsx
│   ├── AgentSelectionScreen.tsx
│   ├── AskScreen.tsx
│   ├── ConfirmationScreen.tsx
│   ├── PasswordScreen.tsx
│   ├── TreeSelectionScreen.tsx
│   └── WebPageScreen.tsx
├── package.json
├── tsconfig.json
├── vitest.config.ts
└── README.md
```

## Event Handling

The CLI processes various agent events in real-time:

- **output.chat**: Chat messages (green color)
- **output.reasoning**: Agent reasoning (yellow color)
- **output.system**: System messages with levels (error/warning/info)
- **state.busy**: Loading states
- **state.idle**: Ready for user input
- **state.exit**: Agent exit notifications
- **input.received**: Echo user input
- **human.request**: Handle interactive prompts

## License

MIT License - see LICENSE file for details.

## Contributing

1. Follow TypeScript best practices
2. Add appropriate error handling
3. Include tests for new functionality
4. Update documentation as needed

This CLI package provides a robust, extensible interface for interacting with TokenRing AI agents using OpenTUI, featuring real-time event processing, comprehensive command support, and intuitive user interactions.
