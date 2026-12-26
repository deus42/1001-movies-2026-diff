// Matches a Letterboxd or IMDb export against the 1001 Movies 2021 → 2026 changes.

import { readFile } from "node:fs/promises";

export const DIFF_URL = new URL("../data/2026-diff.json", import.meta.url);

export async function loadDiff(url = DIFF_URL) {
  return JSON.parse(await readFile(url, "utf8"));
}

/** RFC 4180 rows: quoted fields, escaped quotes, CRLF, BOM. Blank lines are skipped. */
export function parseCsv(text) {
  const input = text.replace(/^\uFEFF/, "");
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;
  const endRow = () => {
    row.push(cell);
    if (row.length > 1 || row[0] !== "") rows.push(row);
    row = [];
    cell = "";
  };
  for (let index = 0; index < input.length; index += 1) {
    const char = input[index];
    if (quoted) {
      if (char === '"' && input[index + 1] === '"') {
        cell += '"';
        index += 1;
      } else if (char === '"') {
        quoted = false;
      } else {
        cell += char;
      }
    } else if (char === '"' && cell === "") {
      quoted = true;
    } else if (char === ",") {
      row.push(cell);
      cell = "";
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && input[index + 1] === "\n") index += 1;
      endRow();
    } else {
      cell += char;
    }
  }
  if (quoted) throw new Error("CSV has an unterminated quoted field");
  if (cell !== "" || row.length > 0) endRow();
  return rows;
}

/**
 * Reads a Letterboxd export (watched.csv, ratings.csv or diary.csv: Name, Year)
 * or an IMDb export (ratings.csv or a list: Const, Title, Original Title, Year).
 */
export function parseWatchedExport(text) {
  const [header = [], ...rows] = parseCsv(text);
  const columns = header.map((name) => name.trim().toLowerCase());
  const column = (name) => columns.indexOf(name);
  const value = (cells, name) => (column(name) >= 0 ? (cells[column(name)] ?? "").trim() : "");

  if (column("const") >= 0 && column("title") >= 0) {
    return {
      format: "imdb",
      films: rows.map((cells) => ({
        title: value(cells, "title"),
        originalTitle: value(cells, "original title") || null,
        year: toYear(value(cells, "year")),
        imdbId: /^tt\d+$/.test(value(cells, "const")) ? value(cells, "const") : null
      }))
    };
  }
  if (column("name") >= 0 && column("year") >= 0) {
    return {
      format: "letterboxd",
      films: rows.map((cells) => ({ title: value(cells, "name"), originalTitle: null, year: toYear(value(cells, "year")), imdbId: null }))
    };
  }
  throw new Error("Unrecognized CSV: expected a Letterboxd export (Name, Year) or an IMDb export (Const, Title, Year)");
}

/** Lower case, no accents, "&" as "and", no punctuation, no leading article "the". */
export function normalizeTitle(title) {
  return title
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/['\u2019]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()
    .replace(/^the /, "");
}

function titleKeys(title) {
  if (!title) return [];
  const keys = [normalizeTitle(title)];
  // "Summer of Soul (...Or, When the Revolution Could Not Be Televised)" is often logged as "Summer of Soul".
  const withoutParenthetical = title.replace(/\s*\([^)]*\)\s*$/, "");
  if (withoutParenthetical !== title) keys.push(normalizeTitle(withoutParenthetical));
  return keys.filter(Boolean);
}

/**
 * IMDb ids decide when both sides have one. Otherwise a title (English or original)
 * must match and the years may differ by at most one, since festival and release years vary.
 */
export function isSameFilm(watched, film) {
  if (watched.imdbId && film.imdb_id) return watched.imdbId === film.imdb_id;
  if (watched.year === null || Math.abs(watched.year - film.year) > 1) return false;
  const filmKeys = new Set([...titleKeys(film.title), ...titleKeys(film.original_title)]);
  return [...titleKeys(watched.title), ...titleKeys(watched.originalTitle)].some((key) => filmKeys.has(key));
}

function entryLabel(entry) {
  return entry.label ?? `${entry.films[0].title} (${entry.films[0].year})`;
}

function checkEntries(entries, watched) {
  return entries.map((entry) => {
    const seen = entry.films.filter((film) => watched.some((item) => isSameFilm(item, film)));
    const status = seen.length === entry.films.length ? "seen" : seen.length > 0 ? "partial" : "unseen";
    return { entry: entry.entry, label: entryLabel(entry), status, films: entry.films, seenFilms: seen.map((film) => film.title) };
  });
}

/** Compares a parsed export with the diff. */
export function checkWatched(diff, watched) {
  const additions = checkEntries(diff.additions, watched);
  const removals = checkEntries(diff.removals, watched);
  return {
    additions,
    removals,
    summary: {
      additionEntries: additions.length,
      additionEntriesSeen: additions.filter((entry) => entry.status === "seen").length,
      additionFilms: additions.reduce((sum, entry) => sum + entry.films.length, 0),
      additionFilmsSeen: additions.reduce((sum, entry) => sum + entry.seenFilms.length, 0),
      removals: removals.length,
      removalsSeen: removals.filter((entry) => entry.status === "seen").length
    }
  };
}

export function formatReport(result) {
  const { summary: s } = result;
  const lines = [
    `2026 additions: ${s.additionEntriesSeen} of ${s.additionEntries} entries seen (${s.additionFilmsSeen} of ${s.additionFilms} films)`
  ];
  for (const entry of result.additions.filter((item) => item.status === "seen")) lines.push(`  [x] ${entry.label}`);
  const partial = result.additions.filter((item) => item.status === "partial");
  for (const entry of partial) lines.push(`  [~] ${entry.label}: seen ${entry.seenFilms.join(", ")}`);
  const remaining = result.additions.filter((item) => item.status === "unseen");
  if (remaining.length + partial.length > 0) {
    lines.push("", `Still to watch (${remaining.length + partial.length}):`);
    for (const entry of partial) {
      const missing = entry.films.filter((film) => !entry.seenFilms.includes(film.title));
      lines.push(`  [ ] ${missing.map((film) => `${film.title} (${film.year})`).join(", ")}, part of ${entry.label}`);
    }
    for (const entry of remaining) lines.push(`  [ ] ${entry.label}, dir. ${entry.films.map((film) => film.director).join(" / ")}`);
  }
  lines.push("", `Removed in 2026 that you have already seen: ${s.removalsSeen} of ${s.removals}`);
  for (const entry of result.removals.filter((item) => item.status === "seen")) lines.push(`  [x] ${entry.label}`);
  return lines.join("\n");
}

function toYear(value) {
  return /^\d{4}$/.test(value) ? Number(value) : null;
}
