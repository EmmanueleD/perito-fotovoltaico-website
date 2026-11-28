import RichText from "./editorial/RichText";
export default function MarkdownContent({ content }: { content: string }) {
  return <RichText content={content} />;
}
