import {useKeyboard} from '@opentui/react';
import React, {useCallback, useState} from 'react';
import {theme} from '../theme.ts';

export interface CommandInputProps {
  history?: string[];
  autoCompletion?: string[];
  onSubmit: (value: string) => void;
  onCancel?: () => void;
  onCtrlC?: () => void;
  prompt?: string;
}

export const CommandInput = ({
  history = [],
  autoCompletion = [],
  onSubmit,
  onCancel,
  onCtrlC,
  prompt = '>',
} : CommandInputProps) => {
  const [key, setKey] = useState(() => Math.random());
  const [value, setValue] = useState('');
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [suggestion, setSuggestion] = useState('');

  useKeyboard((keyEvent) => {
    if (keyEvent.ctrl && keyEvent.name === 'c' && onCtrlC) {
      onCtrlC();
      return;
    }

    if (keyEvent.name === 'escape' && onCancel) {
      onCancel();
      return;
    }

    if (keyEvent.name === 'up' && history.length > 0) {
      const newIndex = Math.min(historyIndex + 1, history.length - 1);
      setHistoryIndex(newIndex);
      setKey(Math.random());
      setValue(history[history.length - 1 - newIndex] ?? '');
      return;
    }

    if (keyEvent.name === 'down' && historyIndex > -1) {
      const newIndex = historyIndex - 1;
      setHistoryIndex(newIndex);
      setKey(Math.random());
      setValue(newIndex >= 0 ? (history[history.length - 1 - newIndex] ?? '') : '');
      return;
    }

    if (keyEvent.name === 'tab' && suggestion) {
      setValue(suggestion);
      setSuggestion('');
      return;
    }

    if (keyEvent.name === 'return') {
      onSubmit(value);
      setValue('');
      setSuggestion('');
      setHistoryIndex(-1);
      return;
    }

    if (keyEvent.name === 'backspace') {
      setValue(prev => prev.slice(0, -1));
      setHistoryIndex(-1);
      return;
    }

    if (keyEvent.raw && !keyEvent.ctrl && !keyEvent.meta) {
      const newValue = value + keyEvent.raw;
      setValue(newValue);
      setHistoryIndex(-1);

      if (newValue && autoCompletion.length > 0) {
        const match = autoCompletion.find(cmd =>
          cmd.toLowerCase().startsWith(newValue.toLowerCase()) && cmd !== newValue
        );
        setSuggestion(match ?? '');
      } else {
        setSuggestion('');
      }
    }
  });

  return (
    <box flexDirection="row">
      <text fg={theme.prompt}>{prompt} </text>
      <text>{value}</text>
    </box>
  );
};
