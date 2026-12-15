import { existsSync, readFileSync } from "node:fs";
import { schemas } from "../lib/content/schemas";

let warnings = 0;
let errors = 0;

function reportNotes(value: unknown, path: string, confirm = false) {
  if (
    typeof value === "string" &&
    (confirm || value.includes("TODO(Cedric)"))
  ) {
    console.warn(`Warning: ${path}: ${value}`);
    warnings++;
  } else if (value && typeof value === "object") {
    for (const [key, child] of Object.entries(value)) {
      reportNotes(child, `${path}.${key}`, confirm || key === "confirm");
    }
  }
}

for (const [name, schema] of Object.entries(schemas)) {
  const file = `content/${name}.json`;
  try {
    const input: unknown = JSON.parse(readFileSync(file, "utf8"));
    reportNotes(input, file);
    const result = schema.safeParse(input);
    if (result.success && "categories" in result.data) {
      for (const { items } of result.data.categories) {
        for (const { photo, id } of items) {
          if (photo && !existsSync(`public${photo.path}`)) {
            console.error(
              `Error: ${file}: missing photo for ${id}: ${photo.path}`,
            );
            errors++;
          }
        }
      }
    }
    if (!result.success) {
      for (const issue of result.error.issues) {
        console.error(
          `Error: ${file}.${issue.path.join(".")}: ${issue.message}`,
        );
        errors++;
      }
    }
  } catch (error) {
    console.error(
      `Error: ${file}:`,
      error instanceof Error ? error.message : error,
    );
    errors++;
  }
}

console.log(
  `Checked ${Object.keys(schemas).length} content files: ${errors} errors, ${warnings} warnings.`,
);
if (errors) process.exitCode = 1;
