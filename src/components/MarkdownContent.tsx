
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface MarkdownContentProps {
  content: string;
}

export default function MarkdownContent({
  content,
}: MarkdownContentProps) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        h2: ({ children }) => (
          <h2 className="mb-4 mt-8 text-3xl font-bold text-blue-900">
            {children}
          </h2>
        ),
        h3: ({ children }) => (
          <h3 className="mb-3 mt-6 text-2xl font-bold text-blue-900">
            {children}
          </h3>
        ),
        p: ({ children }) => (
          <p className="mb-5 leading-8 text-gray-800">
            {children}
          </p>
        ),
        strong: ({ children }) => (
          <strong className="font-bold text-gray-900">
            {children}
          </strong>
        ),
        ul: ({ children }) => (
          <ul className="mb-6 ml-6 list-disc space-y-2">
            {children}
          </ul>
        ),
        ol: ({ children }) => (
          <ol className="mb-6 ml-6 list-decimal space-y-2">
            {children}
          </ol>
        ),
        a: ({ href, children }) => (
          <a href={href} className="text-blue-800 underline">
            {children}
          </a>
        ),
        blockquote: ({ children }) => (
          <blockquote className="my-6 border-l-4 border-blue-800 bg-blue-50 p-4 italic">
            {children}
          </blockquote>
        ),
        table: ({ children }) => (
          <div className="my-8 overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              {children}
            </table>
          </div>
        ),
        th: ({ children }) => (
          <th className="border border-gray-300 bg-blue-900 p-3 text-white">
            {children}
          </th>
        ),
        td: ({ children }) => (
          <td className="border border-gray-300 p-3">
            {children}
          </td>
        ),
      }}
    >
      {content}
    </ReactMarkdown>
  );
}
