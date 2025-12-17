import {
  HumanInterfaceRequestFor,
  HumanInterfaceResponse,
  HumanInterfaceResponseFor
} from "@tokenring-ai/agent/HumanInterfaceRequest";
import AgentManager from '@tokenring-ai/agent/services/AgentManager';
import TokenRingApp from "@tokenring-ai/app";
import {WebHostService} from "@tokenring-ai/web-host";
import {useKeyboard} from '@opentui/react';
import React, {useEffect, useMemo, useState} from 'react';
import {z} from "zod";
import {OpenTUICLIConfigSchema} from "./AgentOpenTUICLI.tsx";
import {useAgentEvents} from './hooks/useAgentEvents.ts';
import AgentChatScreen from './screens/AgentChatScreen.tsx';
import AgentSelectionScreen from './screens/AgentSelectionScreen.tsx';
import AskScreen from "./screens/AskScreen.tsx";
import ConfirmationScreen from './screens/ConfirmationScreen.tsx';
import PasswordScreen from './screens/PasswordScreen.tsx';
import TreeSelectionScreen from './screens/TreeSelectionScreen.tsx';
import WebPageScreen from './screens/WebPageScreen.tsx';

export type Screen =
  | { name: 'selectAgent' }
  | { name: 'chat'; agentId: string }
  | { name: 'askForConfirmation'; request: HumanInterfaceRequestFor<"askForConfirmation">, onResponse: (response: HumanInterfaceResponseFor<'askForConfirmation'>) => void }
  | { name: 'askForPassword'; request: HumanInterfaceRequestFor<"askForPassword">, onResponse: (response: HumanInterfaceResponseFor<'askForPassword'>) => void }
  | { name: 'openWebPage'; request: HumanInterfaceRequestFor<"openWebPage">, onResponse: (response: HumanInterfaceResponseFor<'openWebPage'>) => void }
  | { name: 'askForSingleTreeSelection'; request: HumanInterfaceRequestFor<"askForSingleTreeSelection">, onResponse: (response: HumanInterfaceResponseFor<'askForSingleTreeSelection'>) => void }
  | { name: 'askForMultipleTreeSelection'; request: HumanInterfaceRequestFor<"askForMultipleTreeSelection">, onResponse: (response: HumanInterfaceResponseFor<'askForMultipleTreeSelection'>) => void }
  | { name: 'askForText'; request: HumanInterfaceRequestFor<"askForText">, onResponse: (response: HumanInterfaceResponseFor<'askForText'>) => void };

interface AgentCLIProps extends z.infer<typeof OpenTUICLIConfigSchema> {
  agentManager: AgentManager;
  app: TokenRingApp;
}

export default function AgentCLI({
  app,
  bannerNarrow,
  bannerWide,
  bannerCompact,
  bannerColor
}: AgentCLIProps) {
  const agentManager = useMemo(() => app.requireService(AgentManager), [app]);
  const webHostService = useMemo(() => app.getService(WebHostService), [app]);
  
  useKeyboard((key) => {
    if (key.ctrl && key.name === 'c') {
      if (screen.name === 'selectAgent') {
        process.exit(0);
      } else {
        setScreen({ name: 'selectAgent' });
      }
    }
  });

  const [screen, setScreen] = useState<Screen>({ name: 'selectAgent' });

  const currentAgent = useMemo(() => screen.name === 'chat' ? agentManager.getAgent(screen.agentId) : null, [screen, agentManager]);
  const agentEventState = useAgentEvents(currentAgent);

  if (screen.name === 'selectAgent' || currentAgent === null) {
    return (
      <box flexDirection="column">
        <text fg={bannerColor}>{bannerWide}</text>
        <AgentSelectionScreen
          webHostService={webHostService}
          agentManager={agentManager}
          setScreen={setScreen}
          onCancel={() => process.exit(0)}
        />
      </box>
    );
  }

  if (agentEventState?.waitingOn) {
    const { id, request } = agentEventState.waitingOn;
    const handleResponse = (response: HumanInterfaceResponse) => {
      currentAgent.sendHumanResponse(id, response);
    }
    return (
      <box flexDirection="column">
        <box borderStyle="rounded" paddingLeft={1} paddingRight={1}><text fg={bannerColor}>{bannerCompact}</text></box>
        {request.type === 'askForConfirmation' && (
          <ConfirmationScreen message={request.message} defaultValue={request.default} timeout={request.timeout} onConfirm={handleResponse} />
        )}
        {request.type === 'askForPassword' && (
          <PasswordScreen request={request} onResponse={handleResponse} />
        )}
        {request.type === 'openWebPage' && (
          <WebPageScreen request={request} onResponse={handleResponse} />
        )}
        {(request.type === 'askForSingleTreeSelection') && (
          <TreeSelectionScreen
            request={request}
            onResponse={handleResponse}
          />
        )}
        {(request.type === 'askForMultipleTreeSelection') && (
          <TreeSelectionScreen
            request={request}
            onResponse={handleResponse}
          />
        )}
        {(request.type === 'askForText') && (
          <AskScreen request={request} onResponse={handleResponse} />
        )}
      </box>
    );
  }

  return (
    <box flexDirection="column" enableLayout={true}>
      <box><text fg={bannerColor}>{bannerCompact}</text></box>
      <AgentChatScreen
        agentEventState={agentEventState}
        currentAgent={currentAgent}
        setScreen={setScreen}
      />
    </box>
  );
};
