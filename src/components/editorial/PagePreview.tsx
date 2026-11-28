"use client";
import { useTina } from "tinacms/dist/react";
import MepaBanner from "../MepaBanner";
import Blocks from "../blocks/Blocks";
import { validatePage } from "../../lib/editorial/model";
import type { EditorialPage, SiteSettings } from "../../lib/editorial/model";
type Props = {
  data: Record<string, EditorialPage>;
  query: string;
  variables: Record<string, unknown>;
  collection: string;
  site: SiteSettings;
};
export default function PagePreview(props: Props) {
  const { data } = useTina({
    query: props.query,
    variables: props.variables,
    data: props.data,
  });
  const page = validatePage(data[props.collection]);
  return (
    <main>
      <Blocks
        blocks={page.blocks}
        site={props.site}
        afterFirst={
          props.collection === "homepage" ? <MepaBanner /> : undefined
        }
      />
    </main>
  );
}
