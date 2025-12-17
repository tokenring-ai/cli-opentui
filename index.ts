import {AgentCommandService} from "@tokenring-ai/agent";
import TokenRingApp, {TokenRingPlugin} from "@tokenring-ai/app";
import AgentOpenTUICLI, {OpenTUICLIConfigSchema} from "./AgentOpenTUICLI.tsx";
import chatCommands from "./chatCommands.ts";
import packageJSON from './package.json' with {type: 'json'};

export default {
  name: packageJSON.name,
  version: packageJSON.version,
  description: packageJSON.description,
  install(app: TokenRingApp) {
    app.waitForService(AgentCommandService, agentCommandService =>
      agentCommandService.addAgentCommands(chatCommands)
    );
    const config = app.getConfigSlice('opentuiCLI', OpenTUICLIConfigSchema);
    app.addServices(new AgentOpenTUICLI(app, config));
  },
} as TokenRingPlugin;

export {default as AgentOpenTUICLI, OpenTUICLIConfigSchema} from "./AgentOpenTUICLI.tsx";
