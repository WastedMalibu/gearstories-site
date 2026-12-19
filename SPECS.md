# Showroom data

The Showroom reads three levels of JSON, so a phone only downloads the car someone opens.

1. `data/brands.json` lists brands: `{ "id", "name", "file", "models" }`.
2. `data/<brand>/index.json` lists that brand's models with a few headline numbers for the grid.
3. `data/<brand>/<model>.json` holds everything about one model.

## One model file

A model has one or more **families**. The base car comes first. N Line versions use `"kind": "nline"` and fleet or taxi versions use `"kind": "fleet"`.

Each family holds:

| Key | What it is |
|---|---|
| `source` | The brochure file and a short label shown on the page |
| `trims` | Trim names in the brochure's own order |
| `plan` | Engine and trim plan rows: `{ label, cells }`, one cell per trim (`MT`, `DCT`, `Yes`, or `-`) |
| `specCols`, `specs`, `specPage` | The technical table: groups of rows, each with one value per column, plus the page it came from |
| `features` | Sections of rows: `{ cat, label, cells, page }`, one cell per trim |
| `colours` | Groups (e.g. Knight, Lounge) with colour names, interior, and page |
| `warranty` | Label and text pairs, with page |
| `price` | `cities` (Jaipur only for now), `status` (`pending`, `brochure`, or `checked`), `checked`, `source`, `brochure`, `byTrim`, `jaipur` (`rows` of `variant`, `price`, `trim`, `dualTone`; `from`; `note`) |
| `footnotes`, `flags` | Symbol meanings, and anything that didn't add up in the brochure |

Feature cells: `S` standard, `-` not offered, empty string not stated in the brochure, anything else (`S^`, `PL only`, `iVT Only`) shown as printed.

## Adding prices

Prices are tentative ex-showroom figures for Jaipur only. Other cities come later.
Each family's `price.jaipur.rows` lists every version exactly as Hyundai's Jaipur price page names it, with its price and the brochure trim it belongs to (`null` when the version is not a brochure trim, such as Aura SX+). Set `status` to `checked` and record `checked` (date) and `source`. Use the price source each brand's rule names: Hyundai's own Jaipur page, Mahindra's own site (no city named), or CarDekho's Jaipur price page for the other brands. `scripts/check_data.py` checks that every row points to a real trim and that `from` is the lowest price.

## Adding a brand

Add a folder under `data/`, one file per model in the same shape, an `index.json`, and a line in `brands.json`. The page picks it up without code changes. Run `python3 scripts/check_data.py` before publishing.

## Rules we follow

- Every figure comes from the maker's brochure and carries its page number.
- Nothing is filled in from memory. If a brochure leaves a cell blank, the page says "Not stated".
- Colour swatches are an approximate tone guide; the colour names are the brochure's.
