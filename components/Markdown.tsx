import {Lexer, Token, Tokens} from 'marked';
import React from 'react';
import {theme} from '../theme.ts';

const validLanguages = new Set([
  'python', 'javascript', 'js', 'jsx', 'java', 'cpp', 'c', 'csharp', 'go', 'ruby', 
  'php', 'swift', 'kotlin', 'rust', 'typescript', 'ts', 'tsx', 'scala', 'html', 
  'css', 'json', 'yaml', 'bash', 'sh', 'sql', 'markdown', 'md', 'diff'
]);

function renderInlineTokens(tokens: Token[], key: string = '') {
  return tokens.map((token, index) => {
    const tokenKey = `${key}-${index}`;


    switch (token.type) {
      case 'text':
        return (token as Tokens.Text).text
      /*
      case 'strong':
        return <text key={tokenKey} bold>{renderInlineTokens((token as Tokens.Strong).tokens, tokenKey)}</text>;
      case 'em':
        return <text key={tokenKey} italic>{renderInlineTokens((token as Tokens.Em).tokens, tokenKey)}</text>;
      case 'codespan':
        return <text key={tokenKey} fg={theme.reasoning}>{(token as Tokens.Codespan).text}</text>;
      case 'del':
        return <text key={tokenKey} strikethrough dimColor>{renderInlineTokens((token as Tokens.Del).tokens, tokenKey)}</text>;
      case 'link': {
        const linkToken = token as Tokens.Link;
        const linkText = linkToken.tokens ? renderInlineTokens(linkToken.tokens, tokenKey) : linkToken.text;
        return <text key={tokenKey} fg={theme.systemInfo}>{linkText} ({linkToken.href})</text>;
      }
      case 'image':
        return <text key={tokenKey} fg={theme.spinner}>[Image: {(token as Tokens.Image).title || (token as Tokens.Image).href}]</text>;
      case 'br':
        return <text key={tokenKey}>{'\n'}</text>;
      case 'escape':
        return <text key={tokenKey}>{(token as Tokens.Escape).text}</text>;*/
      default:
        //if ('text' in token) return <text key={tokenKey}>{(token as any).text}</text>;
        //if ('raw' in token) return <text key={tokenKey}>{(token as any).raw}</text>;
        return null;
    }
  });
}

function renderBlockToken(token: Token, index: number) {
  const key = `block-${index}`;

  switch (token.type) {
    case 'heading': {
      const headingToken = token as Tokens.Heading;
      const prefix = '#'.repeat(headingToken.depth) + ' ';
      return (
        <box key={key} marginBottom={1}>
          <text underline={headingToken.depth === 1} fg={headingToken.depth === 1 ? theme.banner : theme.chat}>
            <strong>
              {prefix}{renderInlineTokens(headingToken.tokens, key)}
            </strong>
          </text>
        </box>
      );
    }

    case 'paragraph':
      return <box key={key}><text>{renderInlineTokens((token as Tokens.Paragraph).tokens, key)}</text></box>;

    case 'code': {
      const codeToken = token as Tokens.Code;
      return (
        <box key={key} flexDirection="column">
          <text><strong>{(codeToken.lang ?? 'code').toUpperCase()}</strong></text>
          <text fg={theme.reasoning}>{codeToken.text}</text>
        </box>
      );
    }

    case 'blockquote': {
      const quoteToken = token as Tokens.Blockquote;
      return (
        <box key={key} flexDirection="column" marginBottom={1} paddingLeft={2}>
          {quoteToken.tokens.map((t, i) => (
            <box key={`${key}-quote-${i}`} flexDirection="row">
              <text fg={theme.dimText}>│ </text>
              <box flexDirection="column">{renderBlockToken(t, i)}</box>
            </box>
          ))}
        </box>
      );
    }

    case 'list': {
      const listToken = token as Tokens.List;
      return (
        <box key={key} flexDirection="column">
          {listToken.items.map((item, itemIndex) => {
            const bullet = listToken.ordered ? `${itemIndex + 1}.` : '•';
            const checkbox = item.task ? (item.checked ? '[✓] ' : '[ ] ') : bullet;

            return (
              <box key={`${key}-item-${itemIndex}`} paddingLeft={2} flexDirection="row" gap={1}>
                <text>{checkbox}</text>
                <box flexDirection="column">
                  {item.tokens.map((t, i) => {
                    if (t.type === 'text' && (t as Tokens.Text).tokens) {
                      return <text key={`${key}-item-${itemIndex}-${i}`}>{renderInlineTokens((t as Tokens.Text).tokens!, `${key}-item-${itemIndex}-${i}`)}</text>;
                    }
                    if (t.type === 'paragraph' && (t as Tokens.Paragraph).tokens) {
                      return <text key={`${key}-item-${itemIndex}-${i}`}>{renderInlineTokens((t as Tokens.Paragraph).tokens, `${key}-item-${itemIndex}-${i}`)}</text>;
                    }
                    if (t.type === 'checkbox') return null;
                    return renderBlockToken(t, i);
                  })}
                </box>
              </box>
            );
          })}
        </box>
      );
    }

    case 'hr':
      return <box key={key} flexGrow={1} borderStyle="single" border={true} />;

    case 'table': {
      const tableToken = token as Tokens.Table;
      return (
        <box key={key} flexDirection="column" marginBottom={1}>
          <box>
            {tableToken.header.map((cell, cellIndex) => (
              <box key={`${key}-header-${cellIndex}`} width={20} paddingRight={2}>
                <text bold>{renderInlineTokens(cell.tokens, `${key}-header-${cellIndex}`)}</text>
              </box>
            ))}
          </box>
          <box>
            {tableToken.header.map((_, cellIndex) => (
              <box key={`${key}-sep-${cellIndex}`} width={20} paddingRight={2}>
                <text fg={theme.dimText}>{'─'.repeat(18)}</text>
              </box>
            ))}
          </box>
          {tableToken.rows.map((row, rowIndex) => (
            <box key={`${key}-row-${rowIndex}`}>
              {row.map((cell, cellIndex) => (
                <box key={`${key}-row-${rowIndex}-cell-${cellIndex}`} width={20} paddingRight={2}>
                  <text>{renderInlineTokens(cell.tokens, `${key}-row-${rowIndex}-cell-${cellIndex}`)}</text>
                </box>
              ))}
            </box>
          ))}
        </box>
      );
    }

    case 'space':
      return <box key={key} marginBottom={1} />;

    default:
      //if ('raw' in token) return <box key={key} marginBottom={1}><text>{(token as any).raw}</text></box>;
      return null;
  }
}

export interface MarkdownProps {
  children: string;
}

export function Markdown({ children }: MarkdownProps) {
  const tokens = Lexer.lex(children);
  return <box flexDirection="column">{tokens.map((token, index) => renderBlockToken(token, index))}</box>;
}

export default Markdown;
