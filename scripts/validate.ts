import { FileContentRepository } from "../src/content/posts";

const errors = await new FileContentRepository().validate();

if (errors.length > 0) {
  console.error(errors.join("\n"));
  process.exit(1);
}

console.log("Content is valid.");
