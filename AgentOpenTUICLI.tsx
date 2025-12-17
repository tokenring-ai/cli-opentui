import AgentManager from '@tokenring-ai/agent/services/AgentManager';
import type TokenRingApp from '@tokenring-ai/app';
import type {TokenRingService} from '@tokenring-ai/app/types';
import {createCliRenderer} from "@opentui/core";
import {createRoot} from "@opentui/react";
import {z} from 'zod';
import AgentCLI from "./AgentCLI.tsx";

export const OpenTUICLIConfigSchema = z.object({
  bannerNarrow: z.string(),
  bannerWide: z.string(),
  bannerCompact: z.string(),
  bannerColor: z.string().optional().default('cyan'),
});

export default class AgentOpenTUICLI implements TokenRingService {
  name = 'AgentOpenTUICLI';
  description = 'OpenTUI-based CLI for interacting with agents';

  private readonly app: TokenRingApp;
  private readonly config: z.infer<typeof OpenTUICLIConfigSchema>;

  constructor(app: TokenRingApp, config: z.infer<typeof OpenTUICLIConfigSchema>) {
    this.app = app;
    this.config = config;
  }

  async run(): Promise<void> {
    const renderer = await createCliRenderer({ exitOnCtrlC: false });
    const root = createRoot(renderer);
    
    root.render(
      <AgentCLI
        app={this.app}
        agentManager={this.app.requireService(AgentManager)}
        {...this.config}
      />
    );

    // Keep process alive
    await new Promise(() => {});
  }
}
