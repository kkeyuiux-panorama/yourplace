import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { schemaTypes, singletons } from "./schemas";

export default defineConfig({
  name: "yourplace", title: "YourPlace Music School",
  projectId: process.env.SANITY_STUDIO_PROJECT_ID || "missing-project-id",
  dataset: process.env.SANITY_STUDIO_DATASET || "production",
  plugins: [structureTool({
    structure: (S) => S.list().title("Content").items([
      ...singletons.map((s) => S.listItem().id(s.name).title(s.title).child(S.document().schemaType(s.name).documentId(s.name))),
      S.divider(),
      ...S.documentTypeListItems().filter((i) => !singletons.some((s) => s.name === i.getId())),
    ]),
  })],
  schema: { types: schemaTypes, templates: (all) => all.filter((t) => !singletons.some((s) => s.name === t.schemaType)) },
});
