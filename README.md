# 1001 Movies 2026 diff

What changed between the 2021 and 2026 editions of *1001 Movies You Must See Before You Die*, as data you can reuse, plus a small CLI that checks your Letterboxd or IMDb export against the changes.

- **20 new entries, 21 films.** *Dune* (2021) and *Dune: Part Two* (2024) share one entry. *Buffalo '66* returns after being absent from the 2021 edition.
- **20 films removed.**
- Every film has a year, director, IMDb id and TMDb id.
- Data is CC0. Code is MIT, with no dependencies, on Node.js 20 or newer.

## Files

| File | Contents |
| --- | --- |
| [`data/2026-additions.csv`](data/2026-additions.csv) | One row per added film. The two *Dune* films share entry 5 |
| [`data/2026-removals.csv`](data/2026-removals.csv) | One row per removed film |
| [`data/2026-diff.json`](data/2026-diff.json) | Both lists grouped by entry, with counts, sources and notes |
| [`bin/check-watched.mjs`](bin/check-watched.mjs) | Checks a Letterboxd or IMDb export against the changes |

CSV columns: `entry, title, year, director, imdb_id, tmdb_id, original_title, note`. `original_title` is filled only where it differs from the English title.

## Added in 2026

| # | Film | Year | Director | IMDb | Note |
| ---: | --- | ---: | --- | --- | --- |
| 1 | Buffalo '66 | 1998 | Vincent Gallo | [tt0118789](https://www.imdb.com/title/tt0118789/) | Reinstated: absent from the 2021 edition, back in 2026 |
| 2 | Quo Vadis, Aida? | 2021 | Jasmila Žbanić | [tt8633462](https://www.imdb.com/title/tt8633462/) |  |
| 3 | Drive My Car | 2021 | Ryusuke Hamaguchi | [tt14039582](https://www.imdb.com/title/tt14039582/) |  |
| 4 | Summer of Soul (...Or, When the Revolution Could Not Be Televised) | 2021 | Questlove | [tt7378922](https://www.imdb.com/title/tt7378922/) |  |
| 5 | Dune | 2021 | Denis Villeneuve | [tt1160419](https://www.imdb.com/title/tt1160419/) | One book entry covering both films (Dune I–II) |
|  | Dune: Part Two | 2024 | Denis Villeneuve | [tt15239678](https://www.imdb.com/title/tt15239678/) |  |
| 6 | Aftersun | 2022 | Charlotte Wells | [tt19770238](https://www.imdb.com/title/tt19770238/) |  |
| 7 | RRR | 2022 | S. S. Rajamouli | [tt8178634](https://www.imdb.com/title/tt8178634/) |  |
| 8 | Anatomy of a Fall | 2023 | Justine Triet | [tt17009710](https://www.imdb.com/title/tt17009710/) |  |
| 9 | Barbie | 2023 | Greta Gerwig | [tt1517268](https://www.imdb.com/title/tt1517268/) |  |
| 10 | Oppenheimer | 2023 | Christopher Nolan | [tt15398776](https://www.imdb.com/title/tt15398776/) |  |
| 11 | The Zone of Interest | 2023 | Jonathan Glazer | [tt7160372](https://www.imdb.com/title/tt7160372/) |  |
| 12 | Sing Sing | 2024 | Greg Kwedar | [tt28479262](https://www.imdb.com/title/tt28479262/) |  |
| 13 | The Brutalist | 2024 | Brady Corbet | [tt8999762](https://www.imdb.com/title/tt8999762/) |  |
| 14 | Anora | 2024 | Sean Baker | [tt28607951](https://www.imdb.com/title/tt28607951/) |  |
| 15 | One Battle After Another | 2025 | Paul Thomas Anderson | [tt30144839](https://www.imdb.com/title/tt30144839/) |  |
| 16 | Sorry, Baby | 2025 | Eva Victor | [tt32843349](https://www.imdb.com/title/tt32843349/) |  |
| 17 | It Was Just an Accident | 2025 | Jafar Panahi | [tt36491653](https://www.imdb.com/title/tt36491653/) |  |
| 18 | Sinners | 2025 | Ryan Coogler | [tt31193180](https://www.imdb.com/title/tt31193180/) |  |
| 19 | Weapons | 2025 | Zach Cregger | [tt26581740](https://www.imdb.com/title/tt26581740/) |  |
| 20 | Sirāt | 2025 | Oliver Laxe | [tt32298285](https://www.imdb.com/title/tt32298285/) |  |

## Removed in 2026

| # | Film | Year | Director | IMDb |
| ---: | --- | ---: | --- | --- |
| 1 | The Thin Red Line | 1998 | Terrence Malick | [tt0120863](https://www.imdb.com/title/tt0120863/) |
| 2 | The Cabin in the Woods | 2012 | Drew Goddard | [tt1259521](https://www.imdb.com/title/tt1259521/) |
| 3 | Phantom Thread | 2017 | Paul Thomas Anderson | [tt5776858](https://www.imdb.com/title/tt5776858/) |
| 4 | BlacKkKlansman | 2018 | Spike Lee | [tt7349662](https://www.imdb.com/title/tt7349662/) |
| 5 | Capernaum | 2018 | Nadine Labaki | [tt8267604](https://www.imdb.com/title/tt8267604/) |
| 6 | Roma | 2018 | Alfonso Cuarón | [tt6155172](https://www.imdb.com/title/tt6155172/) |
| 7 | Booksmart | 2019 | Olivia Wilde | [tt1489887](https://www.imdb.com/title/tt1489887/) |
| 8 | Joker | 2019 | Todd Phillips | [tt7286456](https://www.imdb.com/title/tt7286456/) |
| 9 | Little Women | 2019 | Greta Gerwig | [tt3281548](https://www.imdb.com/title/tt3281548/) |
| 10 | Once Upon a Time... in Hollywood | 2019 | Quentin Tarantino | [tt7131622](https://www.imdb.com/title/tt7131622/) |
| 11 | The Farewell | 2019 | Lulu Wang | [tt8637428](https://www.imdb.com/title/tt8637428/) |
| 12 | The Lighthouse | 2019 | Robert Eggers | [tt7984734](https://www.imdb.com/title/tt7984734/) |
| 13 | The Vast of Night | 2019 | Andrew Patterson | [tt6803046](https://www.imdb.com/title/tt6803046/) |
| 14 | Ma Rainey's Black Bottom | 2020 | George C. Wolfe | [tt10514222](https://www.imdb.com/title/tt10514222/) |
| 15 | Never Rarely Sometimes Always | 2020 | Eliza Hittman | [tt7772582](https://www.imdb.com/title/tt7772582/) |
| 16 | Rocks | 2020 | Sarah Gavron | [tt9067182](https://www.imdb.com/title/tt9067182/) |
| 17 | Saint Maud | 2020 | Rose Glass | [tt7557108](https://www.imdb.com/title/tt7557108/) |
| 18 | Soul | 2020 | Pete Docter | [tt2948372](https://www.imdb.com/title/tt2948372/) |
| 19 | Tenet | 2020 | Christopher Nolan | [tt6723592](https://www.imdb.com/title/tt6723592/) |
| 20 | The Assistant | 2020 | Kitty Green | [tt9000224](https://www.imdb.com/title/tt9000224/) |

## Edge cases

- **Dune I–II** is one entry in the 2026 edition. The CLI counts it as seen only when you have seen both films and reports it as partial when you have seen one.
- **Buffalo '66** is not in the 2021 edition and comes back in 2026, so it is listed as an addition marked `reinstated`.
- **Monos** (2019) is in the 2020 edition and already gone from 2021. It is not a 2026 removal, although some fan lists count it as one.
- **Dracula** (1958) is in both the 2021 and 2026 editions. Some fan lists show it as a 2026 return.

## Check your watch history

Export your history:

- **Letterboxd:** Settings → Data → Export your data, then use `watched.csv` (`ratings.csv` and `diary.csv` also work).
- **IMDb:** Your Ratings → ⋯ → Export, which gives `ratings.csv`. List exports also work.

Then run:

```sh
node bin/check-watched.mjs ~/Downloads/letterboxd/watched.csv
node bin/check-watched.mjs ~/Downloads/ratings.csv --json
```

Output for [`examples/sample-letterboxd-watched.csv`](examples/sample-letterboxd-watched.csv), shortened:

```text
Read 11 films from a Letterboxd export.

2026 additions: 6 of 20 entries seen (7 of 21 films)
  [x] Quo Vadis, Aida? (2021)
  ...
  [~] Dune: Part One and Part Two: seen Dune

Still to watch (14):
  [ ] Dune: Part Two (2024), part of Dune: Part One and Part Two
  [ ] Buffalo '66 (1998), dir. Vincent Gallo
  ...

Removed in 2026 that you have already seen: 3 of 20
  [x] Joker (2019)
  [x] Once Upon a Time... in Hollywood (2019)
  [x] Tenet (2020)
```

How films are matched:

1. If both your export and the data have an IMDb id (IMDb exports do), the ids decide.
2. Otherwise the title must match and the years may differ by one at most. Titles are compared without case, accents, punctuation or a leading "The". The original title also counts, and so does the part before a trailing parenthesis, so *Summer of Soul* matches the full title.

## Interactive checklists

To tick films off in a browser instead, AllCheck has free web checklists for the full 2026 edition and for the earlier full list:

- https://allcheck.app/lists/1001-movies-2026-edition
- https://allcheck.app/lists/1001-movies-you-must-see-before-you-die

Disclosure: the maintainer of this repository also builds AllCheck.

## Sources

- Which titles changed comes from Matthew Hunt's page-by-page comparison of the 2021 and 2026 editions: [overview](https://blog.matthewhunt.com/2026/10/1001-movies-you-must-see-before-you-die.html), [2021 transcription (PDF)](https://www.matthewhunt.com/blog/text/1001movies2021.pdf), [2026 transcription (PDF)](https://www.matthewhunt.com/blog/text/1001movies2026.pdf). Physical copies of the book were not checked.
- Years, directors, IMDb ids and TMDb ids follow TMDb's catalog records, checked on 26 December 2026. A release year here can differ by one from the year printed in the book.

Corrections are welcome as issues or pull requests. Please link a source.

## Development

```sh
node --test
```

## License

The data in `data/` and `examples/` is [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). The code in `bin/`, `src/` and `test/` is MIT. See [LICENSE](LICENSE).
