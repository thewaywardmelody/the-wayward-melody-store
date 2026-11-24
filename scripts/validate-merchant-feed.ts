// Validate the Google Merchant Center feed produced by the V2 home CSV output.
// Bun only, no dependencies. Run from the repository root:
//   bun scripts/validate-merchant-feed.ts _gen/v2/index.csv
//
// Checks: header present, row count against the real product pages (drafts and
// documented exclusions aside), unique IDs, absolute links and images, the
// price format, the availability set, and obvious empty fields.

const csvPath = process.argv[2] ?? "website/public/index.csv";
const contentDir = "website/content";

const failures: string[] = [];
const warnings: string[] = [];

const csvFile = Bun.file(csvPath);
if (!(await csvFile.exists())) {
  console.error(`Missing feed: ${csvPath}`);
  process.exit(1);
}
const text = await csvFile.text();

const parseCsv = (input: string): string[][] => {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;

  for (let i = 0; i < input.length; i += 1) {
    const char = input[i];
    if (quoted) {
      if (char === '"') {
        if (input[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          quoted = false;
        }
      } else {
        field += char;
      }
    } else if (char === '"') {
      quoted = true;
    } else if (char === ",") {
      row.push(field);
      field = "";
    } else if (char === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else if (char !== "\r") {
      field += char;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((cells) => cells.some((cell) => cell.trim() !== ""));
};

const rows = parseCsv(text);
if (rows.length === 0) {
  console.error("The feed is empty.");
  process.exit(1);
}

const header = rows[0];
const records = rows.slice(1).map((cells) => {
  const record: Record<string, string> = {};
  header.forEach((name, index) => {
    record[name] = cells[index] ?? "";
  });
  return record;
});

const requiredColumns = [
  "id",
  "title",
  "description",
  "link",
  "image_link",
  "availability",
  "price",
  "condition",
  "brand",
  "identifier_exists",
  "google_product_category",
  "product_type",
];
for (const column of requiredColumns) {
  if (!header.includes(column)) failures.push(`Missing column: ${column}`);
}
if (!header.includes("additional_image_link")) {
  warnings.push("No additional_image_link column; extra product images are not in the feed.");
}

const ids = new Set<string>();
const absolute = /^https?:\/\/\S+$/;
const pricePattern = /^\d+\.\d{2} EUR$/;
const availabilitySet = new Set(["in_stock", "out_of_stock", "preorder"]);

for (const [index, record] of records.entries()) {
  const line = index + 2;
  if (!record.id) failures.push(`Row ${line}: empty id`);
  if (ids.has(record.id)) failures.push(`Row ${line}: duplicate id ${record.id}`);
  ids.add(record.id);

  if (!record.title) failures.push(`Row ${line}: empty title`);
  if (!record.description) failures.push(`Row ${line}: empty description`);
  if (record.description.length < 200) {
    warnings.push(`Row ${line} (${record.id}): short description (${record.description.length} chars)`);
  }
  if (!absolute.test(record.link)) failures.push(`Row ${line}: link is not absolute: ${record.link}`);
  if (!absolute.test(record.image_link)) {
    failures.push(`Row ${line}: image_link is not absolute: ${record.image_link}`);
  }
  for (const [key, value] of Object.entries(record)) {
    if (key === "additional_image_link" && value === "") continue;
    if (value.startsWith("http") && !absolute.test(value)) failures.push(`Row ${line}: bad URL in ${key}`);
  }
  if (!pricePattern.test(record.price)) failures.push(`Row ${line}: bad price: ${record.price}`);
  if (!availabilitySet.has(record.availability)) {
    failures.push(`Row ${line}: bad availability: ${record.availability}`);
  }
  if (record.condition !== "new") failures.push(`Row ${line}: condition should be new`);
  if (!record.brand) failures.push(`Row ${line}: empty brand`);
  if (record.identifier_exists !== "no") {
    warnings.push(`Row ${line}: identifier_exists is "${record.identifier_exists}"`);
  }
  if (record.google_product_category) {
    warnings.push(`Row ${line}: google_product_category is set; the owner mapping is still pending`);
  }
}

// Compare the feed with the real product pages. Drafts are not published and
// products without a usable image or price are deliberately skipped.
const glob = new Bun.Glob("**/index.md");
let productPages = 0;
let draftPages = 0;
for await (const relative of glob.scan({ cwd: contentDir, onlyFiles: true })) {
  const path = `${contentDir}/${relative}`;
  const file = Bun.file(path);
  if ((await file.size) === 0) continue;
  const head = (await file.text()).slice(0, 2000);
  if (!/^type:\s*["']?product/m.test(head)) continue;
  if (/^draft:\s*true/m.test(head)) {
    draftPages += 1;
    continue;
  }
  productPages += 1;
}

const missingRows = productPages - records.length;
if (missingRows > 0) {
  warnings.push(
    `${missingRows} of ${productPages} published product pages are not in the feed ` +
      `(missing image, missing price, or placeholder image). Drafts skipped: ${draftPages}.`,
  );
}
if (records.length > productPages) {
  failures.push(`Feed has ${records.length} rows but only ${productPages} published products exist`);
}

console.log(`Feed: ${csvPath}`);
console.log(`Products published: ${productPages}; rows: ${records.length}`);
if (warnings.length > 0) {
  console.log(`\nWarnings (${warnings.length}):`);
  for (const warning of warnings.slice(0, 25)) console.log(`  - ${warning}`);
}
if (failures.length > 0) {
  console.error(`\nFailures (${failures.length}):`);
  for (const failure of failures.slice(0, 50)) console.error(`  - ${failure}`);
  process.exit(1);
}
console.log("\nFeed validation passed.");
