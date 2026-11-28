import client from "../../../tina/__generated__/client";
import type { EditorialPage } from "./model";
export async function pagePreview(
  collection: "page" | "homepage",
  relativePath: string,
  fallback: EditorialPage,
) {
  if (process.env.TINA_PUBLIC_IS_LOCAL === "true") {
    const result =
      collection === "page"
        ? await client.queries.page({ relativePath })
        : await client.queries.homepage({ relativePath });
    return {
      query: result.query,
      variables: result.variables,
      data: result.data as unknown as Record<string, EditorialPage>,
    };
  }
  // Public exports render filesystem content. useTina's query is only activated
  // by the native admin iframe; no cloud request is made for ordinary visitors.
  const { queries } = await import("../../../tina/__generated__/types");
  let document = "";
  const capture = {
    request: async ({ query }: { query: string }) => {
      document = query;
      return { data: {}, errors: null };
    },
  };
  await queries(capture as never)[collection]({ relativePath });
  return {
    query: document,
    variables: { relativePath },
    data: { [collection]: fallback },
  };
}
