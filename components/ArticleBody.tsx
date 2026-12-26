import { Fragment } from 'react';
import Link from 'next/link';
import type { Block } from '@/lib/articles';

const MARKS = /\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*/g;

/** Turns **bold** and [links](/posts) into the real thing. */
function Text({ children }: { children: string }) {
  const parts: React.ReactNode[] = [];
  let end = 0;
  for (const match of children.matchAll(MARKS)) {
    const [whole, label, href, bold] = match;
    parts.push(children.slice(end, match.index));
    if (bold) parts.push(<strong>{bold}</strong>);
    else if (href.startsWith('/')) parts.push(<Link href={href}>{label}</Link>);
    else parts.push(<a href={href}>{label}</a>);
    end = match.index + whole.length;
  }
  parts.push(children.slice(end));
  return (
    <>
      {parts.map((part, i) => (
        <Fragment key={i}>{part}</Fragment>
      ))}
    </>
  );
}

const items = (list: string[]) =>
  list.map((item, i) => (
    <li key={i}>
      <Text>{item}</Text>
    </li>
  ));

export default function ArticleBody({ blocks }: { blocks: Block[] }) {
  return (
    <>
      {blocks.map((block, i) => {
        if (typeof block === 'string') {
          return (
            <p key={i} className={i === 0 ? '!mt-0' : undefined}>
              <Text>{block}</Text>
            </p>
          );
        }
        if ('h2' in block) return <h2 key={i} className={i === 0 ? '!mt-0' : undefined}>{block.h2}</h2>;
        if ('list' in block) return <ul key={i}>{items(block.list)}</ul>;
        if ('steps' in block) return <ol key={i}>{items(block.steps)}</ol>;
        return (
          <table key={i}>
            <thead>
              <tr>
                {block.table.head.map((cell) => (
                  <th key={cell}>{cell}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.table.rows.map(([name, ...cells], r) => (
                <tr key={r}>
                  <th scope="row">
                    <Text>{name}</Text>
                  </th>
                  {cells.map((cell, c) => (
                    <td key={c}>
                      <Text>{cell}</Text>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        );
      })}
    </>
  );
}
