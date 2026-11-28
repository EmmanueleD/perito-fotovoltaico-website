import ReactMarkdown from "react-markdown";
import { TinaMarkdown } from "tinacms/dist/rich-text";
import type { Components } from "tinacms/dist/rich-text";
import { safeUrl } from "../../lib/editorial/model";
function permitted(value: string) {
  try {
    return safeUrl(value);
  } catch {
    return undefined;
  }
}
const components: Components<Record<string, never>> = {
  a: (props) => <a href={permitted(props?.url ?? "")}>{props?.children}</a>,
  img: (props) => {
    const src = permitted(props?.url ?? "");
    return src ? <img src={src} alt={props?.alt ?? ""} loading="lazy" /> : null;
  },
};
export default function RichText({
  content,
}: {
  content?: string | object | null;
}) {
  if (!content) return null;
  return (
    <div className="editorial-prose">
      {typeof content === "string" ? (
        <ReactMarkdown skipHtml>{content}</ReactMarkdown>
      ) : (
        <TinaMarkdown
          content={content as Parameters<typeof TinaMarkdown>[0]["content"]}
          components={components}
        />
      )}
    </div>
  );
}
