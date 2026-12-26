#!/usr/bin/env node
// Usage: check-watched <letterboxd-watched.csv | imdb-ratings.csv> [--json]

import { readFile } from "node:fs/promises";
import { parseArgs } from "node:util";
import { checkWatched, formatReport, loadDiff, parseWatchedExport } from "../src/match.mjs";

const USAGE = `Usage: check-watched <export.csv> [--json]

<export.csv> is a Letterboxd export (watched.csv, ratings.csv or diary.csv)
or an IMDb export (ratings.csv or a list export).

Prints which of the 2026 edition's new entries you have seen, which remain,
and which of the 20 removed films you have already watched.

Options:
  --json       print the result as JSON
  -h, --help   show this help`;

async function main(argv) {
  let parsed;
  try {
    parsed = parseArgs({ args: argv, allowPositionals: true, options: { json: { type: "boolean" }, help: { type: "boolean", short: "h" } } });
  } catch (error) {
    console.error(`${error.message}\n\n${USAGE}`);
    return 2;
  }
  if (parsed.values.help) {
    console.log(USAGE);
    return 0;
  }
  if (parsed.positionals.length !== 1) {
    console.error(USAGE);
    return 2;
  }
  const exported = parseWatchedExport(await readFile(parsed.positionals[0], "utf8"));
  const result = checkWatched(await loadDiff(), exported.films);
  if (parsed.values.json) {
    console.log(JSON.stringify({ format: exported.format, ...result }, null, 2));
  } else {
    console.log(`Read ${exported.films.length} films from a ${exported.format === "imdb" ? "IMDb" : "Letterboxd"} export.\n`);
    console.log(formatReport(result));
  }
  return 0;
}

main(process.argv.slice(2)).then(
  (code) => {
    process.exitCode = code;
  },
  (error) => {
    console.error(`check-watched: ${error.message}`);
    process.exitCode = 1;
  }
);
