import ReactMarkdown from "react-markdown";
export default function MarkdownContent({ content }: { content: string }) {
  return (
    <div className="editorial-prose">
      <ReactMarkdown skipHtml>{content}</ReactMarkdown>
    </div>
  );
}
