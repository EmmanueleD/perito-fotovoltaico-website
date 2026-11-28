
"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { TinaMarkdown } from "tinacms/dist/rich-text";
import type { ReactNode } from "react";

interface RichTextContentProps {
  content?: unknown;
}

export default function RichTextContent({
  content,
}: RichTextContentProps) {
  if (!content) return null;

  if (typeof content === "string") {
    return (
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          p: ({ children }) => (
            <p className="mb-4 leading-relaxed">
              {children}
            </p>
          ),
          strong: ({ children }) => (
            <strong className="font-bold">
              {children}
            </strong>
          ),
          a: ({ href, children }) => (
            <a href={href} className="text-blue-800 underline">
              {children}
            </a>
          ),
          ul: ({ children }) => (
            <ul className="mb-4 ml-6 list-disc">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="mb-4 ml-6 list-decimal">
              {children}
            </ol>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    );
  }

  return (
    <TinaMarkdown
      content={content as never}
      components={{
        p: (props?: { children?: ReactNode }) => (
          <p className="mb-4 leading-relaxed">
            {props?.children}
          </p>
        ),
      }}
    />
  );
}
