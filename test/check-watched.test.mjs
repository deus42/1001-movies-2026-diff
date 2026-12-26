import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { readFile } from "node:fs/promises";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { checkWatched, isSameFilm, loadDiff, normalizeTitle, parseCsv, parseWatchedExport } from "../src/match.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const diff = await loadDiff();
const find = (list, title) => list.flatMap((entry) => entry.films).find((film) => film.title === title);
const run = promisify(execFile);

describe("data", () => {
  it("has 20 addition entries holding 21 films and 20 removals", () => {
    assert.deepEqual(diff.counts, { additions_entries: 20, additions_films: 21, removals: 20 });
    assert.equal(diff.additions.length, 20);
    assert.equal(diff.additions.flatMap((entry) => entry.films).length, 21);
    assert.equal(diff.removals.length, 20);
  });

  it("keeps Dune I–II as one entry and marks Buffalo '66 as reinstated", () => {
    const dune = diff.additions.find((entry) => entry.films.length === 2);
    assert.deepEqual(dune.films.map((film) => film.title), ["Dune", "Dune: Part Two"]);
    const buffalo = diff.additions.find((entry) => entry.films[0].title === "Buffalo '66");
    assert.equal(buffalo.reinstated, true);
    assert.equal(diff.additions.filter((entry) => entry.reinstated).length, 1);
  });

  it("gives every film a title, year, director, IMDb id and TMDb id, with no duplicates", () => {
    const films = [...diff.additions, ...diff.removals].flatMap((entry) => entry.films);
    for (const film of films) {
      assert.ok(film.title && film.director, film.title);
      assert.match(String(film.year), /^(19|20)\d\d$/);
      assert.match(film.imdb_id, /^tt\d{7,8}$/);
      assert.ok(Number.isInteger(film.tmdb_id));
    }
    assert.equal(new Set(films.map((film) => film.imdb_id)).size, films.length);
    assert.equal(new Set(films.map((film) => film.tmdb_id)).size, films.length);
  });

  it("matches the CSV files row for row", async () => {
    for (const [file, entries] of [["2026-additions.csv", diff.additions], ["2026-removals.csv", diff.removals]]) {
      const [header, ...rows] = parseCsv(await readFile(new URL(`../data/${file}`, import.meta.url), "utf8"));
      assert.deepEqual(header, ["entry", "title", "year", "director", "imdb_id", "tmdb_id", "original_title", "note"]);
      const films = entries.flatMap((entry) => entry.films.map((film) => [String(entry.entry), film.title, String(film.year), film.director, film.imdb_id, String(film.tmdb_id)]));
      assert.deepEqual(rows.map((row) => row.slice(0, 6)), films, file);
    }
  });
});

describe("parsing exports", () => {
  it("reads quoted Letterboxd titles with commas", () => {
    const { format, films } = parseWatchedExport('Date,Name,Year,Letterboxd URI\n2022-01-09,"Quo Vadis, Aida?",2021,\n2025-01-01,"Sorry, Baby",2025,\n');
    assert.equal(format, "letterboxd");
    assert.deepEqual(films.map((film) => film.title), ["Quo Vadis, Aida?", "Sorry, Baby"]);
  });

  it("reads IMDb ratings exports with a BOM and CRLF line endings", () => {
    const text = "\uFEFFConst,Your Rating,Date Rated,Title,Original Title,URL,Title Type,IMDb Rating,Runtime (mins),Year\r\ntt15398776,9,2023-07-23,Oppenheimer,Oppenheimer,,Movie,8.3,180,2023\r\n";
    const { format, films } = parseWatchedExport(text);
    assert.equal(format, "imdb");
    assert.deepEqual(films[0], { title: "Oppenheimer", originalTitle: "Oppenheimer", year: 2023, imdbId: "tt15398776" });
  });

  it("rejects other CSV files", () => {
    assert.throws(() => parseWatchedExport("foo,bar\n1,2\n"), /Unrecognized CSV/);
  });
});

describe("matching", () => {
  it("normalizes accents, punctuation, ellipses and a leading 'The'", () => {
    assert.equal(normalizeTitle("Sirāt"), "sirat");
    assert.equal(normalizeTitle("Once Upon a Time… in Hollywood"), normalizeTitle("Once Upon a Time... in Hollywood"));
    assert.equal(normalizeTitle("The Zone of Interest"), "zone of interest");
    assert.equal(normalizeTitle("Buffalo ’66"), normalizeTitle("Buffalo '66"));
  });

  it("matches by IMDb id, and an id mismatch wins over an equal title", () => {
    const oppenheimer = find(diff.additions, "Oppenheimer");
    assert.equal(isSameFilm({ title: "Anything", year: null, imdbId: "tt15398776" }, oppenheimer), true);
    const littleWomen = find(diff.removals, "Little Women");
    assert.equal(isSameFilm({ title: "Little Women", year: 2019, imdbId: "tt0000000" }, littleWomen), false);
  });

  it("matches title and year within one year, and not beyond", () => {
    const roma = find(diff.removals, "Roma");
    assert.equal(isSameFilm({ title: "Roma", year: 2018, imdbId: null }, roma), true);
    assert.equal(isSameFilm({ title: "Roma", year: 2019, imdbId: null }, roma), true);
    assert.equal(isSameFilm({ title: "Roma", year: 1972, imdbId: null }, roma), false);
    assert.equal(isSameFilm({ title: "Roma", year: null, imdbId: null }, roma), false);
  });

  it("matches the original title and the short form of a parenthetical title", () => {
    assert.equal(isSameFilm({ title: "Anatomie d'une chute", year: 2023, imdbId: null }, find(diff.additions, "Anatomy of a Fall")), true);
    const summer = find(diff.additions, "Summer of Soul (...Or, When the Revolution Could Not Be Televised)");
    assert.equal(isSameFilm({ title: "Summer of Soul", year: 2021, imdbId: null }, summer), true);
  });

  it("counts Dune I–II as seen only when both films are seen", () => {
    const one = checkWatched(diff, [{ title: "Dune", year: 2021, imdbId: null }]);
    const dune = one.additions.find((entry) => entry.films.length === 2);
    assert.equal(dune.status, "partial");
    assert.deepEqual(dune.seenFilms, ["Dune"]);
    assert.equal(one.summary.additionEntriesSeen, 0);
    assert.equal(one.summary.additionFilmsSeen, 1);

    const both = checkWatched(diff, [
      { title: "Dune", year: 2021, imdbId: null },
      { title: "Dune: Part Two", year: 2024, imdbId: null }
    ]);
    assert.equal(both.additions.find((entry) => entry.films.length === 2).status, "seen");
    assert.equal(both.summary.additionEntriesSeen, 1);
  });

  it("checks the sample Letterboxd export end to end", async () => {
    const text = await readFile(new URL("../examples/sample-letterboxd-watched.csv", import.meta.url), "utf8");
    const result = checkWatched(diff, parseWatchedExport(text).films);
    assert.deepEqual(result.summary, {
      additionEntries: 20, additionEntriesSeen: 6, additionFilms: 21, additionFilmsSeen: 7, removals: 20, removalsSeen: 3
    });
    assert.deepEqual(
      result.removals.filter((entry) => entry.status === "seen").map((entry) => entry.films[0].title),
      ["Joker", "Once Upon a Time... in Hollywood", "Tenet"]
    );
  });
});

describe("cli", () => {
  it("prints a report and JSON", async () => {
    const { stdout } = await run(process.execPath, ["bin/check-watched.mjs", "examples/sample-letterboxd-watched.csv"], { cwd: root });
    assert.match(stdout, /2026 additions: 6 of 20 entries seen \(7 of 21 films\)/);
    assert.match(stdout, /Removed in 2026 that you have already seen: 3 of 20/);
    const json = await run(process.execPath, ["bin/check-watched.mjs", "examples/sample-letterboxd-watched.csv", "--json"], { cwd: root });
    assert.equal(JSON.parse(json.stdout).format, "letterboxd");
  });

  it("exits 2 without a file", async () => {
    await assert.rejects(run(process.execPath, ["bin/check-watched.mjs"], { cwd: root }), (error) => error.code === 2);
  });
});
