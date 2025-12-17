import {Agent, AgentCommandService} from '@tokenring-ai/agent';
import {AgentEventState} from "@tokenring-ai/agent/state/agentEventState";
import {CommandHistoryState} from '@tokenring-ai/agent/state/commandHistoryState';
import Markdown from "../components/Markdown.tsx";
import React, {useCallback, useMemo, useState} from 'react';
import {Screen} from "../AgentCLI.tsx"
import {CommandInput} from '../components/CommandInput.tsx';
import {useOutputBlocks} from "../hooks/useOutputBlocks.tsx";
import {theme} from '../theme.ts';

interface AgentChatScreenProps {
  agentEventState: AgentEventState | null;
  currentAgent: Agent;
  setScreen: (screen: Screen) => void;
}

export default function AgentChatScreen({
  agentEventState,
  currentAgent,
  setScreen,
}: AgentChatScreenProps) {
  const blocks = useOutputBlocks(agentEventState?.events ?? null);
  const [spinning, setSpinning] = useState(false);

  const availableCommands = useMemo(() => {
    if (!currentAgent) return [];
    const commandService = currentAgent.requireServiceByType(AgentCommandService);
    return [...commandService.getCommandNames().map(cmd => `/${cmd}`), '/switch'];
  }, [currentAgent]);

  const commandHistory = useMemo(() => {
    if (!currentAgent) return [];
    return currentAgent.getState(CommandHistoryState).commands;
  }, [currentAgent]);

  const handleCommandSubmit = useCallback((value: string) => {
    if (!currentAgent) return;

    if (value === '/switch') {
      setScreen({ name: 'selectAgent' });
      return;
    }

    currentAgent.handleInput({ message: value });
  }, [currentAgent, setScreen]);

  const handleSwitchToAgentSelect = useCallback(() => {
    setScreen({ name: 'selectAgent' });
  }, [setScreen]);

  return (
    <scrollbox stickyScroll={true} stickyStart="bottom">
      <box flexDirection="column" width={120}>
        {blocks.slice(-100).map((block, idx) =>
          block.type === 'reasoning' ?
            <box key={idx} flexDirection="column" marginTop={1} marginBottom={1}>
              <box flexDirection="row">
                <box width={2} borderStyle="single"  />
                <text>  Thinking  </text>
                <box flexGrow={1} borderStyle="single" />
              </box>
              <text fg={theme.reasoning}>{block.content}</text>
            </box>
          : block.type === 'input' ?
            <box key={idx} marginTop={1} flexDirection="row">
              <text fg={theme.input}>user &gt; </text><text>{block.content}</text>
            </box>
          : block.type === 'system' ?
            <box key={idx}>
              <text fg={ block.level === 'info' ? theme.systemInfo : block.level === 'warning' ? theme.systemWarning : theme.systemError }>{ block.content }</text>
            </box>
          :
            <box key={idx} flexDirection="column"  marginTop={1} marginBottom={1}>
              <Markdown key={idx}>{block.content}</Markdown>
            </box>
        )}
        <box marginTop={1} />
        {agentEventState?.busyWith && (
          <box>
            <text fg={theme.spinner}>⠋ {agentEventState.busyWith}</text>
          </box>
        )}
        {agentEventState?.idle && (
          <CommandInput
            prompt="user >"
            history={commandHistory}
            autoCompletion={availableCommands}
            onSubmit={handleCommandSubmit}
            onCancel={() => currentAgent?.systemMessage('[Input cancelled]', 'warning')}
            onCtrlC={handleSwitchToAgentSelect}
          />
        )}
      </box>
    </scrollbox>
  );
}
