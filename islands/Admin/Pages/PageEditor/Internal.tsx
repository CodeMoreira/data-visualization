import { DataSource } from "../../../../utils/db.ts";
import PageBuilder, { BarChart, Text } from "../../../PageBuilder/index.tsx";
import { PageElement as PageElementFromBuilder } from "./../../../PageBuilder/types.ts";

// import PageBuilder, {
//   BarChart,
//   Text,
//   type Content
// } from "../../../PageBuilder/another.tsx";

export type content = PageElementFromBuilder[];
// export type content = Content;

interface PageEditorInternalProps {
  content: content | null;
  setContent: (content: content) => void;
  dataSources: DataSource[];
  isPreviewMode: boolean;
}

export default function PageEditorInternal({
  content,
  setContent,
  dataSources,
  isPreviewMode
}: PageEditorInternalProps) {
  return (
    <PageBuilder
      elements={{
        Text: {
          element: Text,
          editableProps: {
            text: { type: "string" },
            size: { type: "number" },
            bold: { type: "boolean" }
          },
          defaultProps: { text: "Me edite!", size: 2, bold: false }
        },
        BarChart: {
          element: BarChart,
          editableProps: {
            data: { type: "array" },
            width: { type: "string" },
            height: { type: "string" }
          },
          defaultProps: {
            data: [
              { name: "A", value: 200, description: "" },
              { name: "B", value: 10, description: "" }
            ],
            width: "100%",
            height: "500px"
          }
        }
      }}
      onChange={(content) => setContent(content)}
    />
  );
}
