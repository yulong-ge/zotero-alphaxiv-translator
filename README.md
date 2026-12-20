# alphaXiv Zotero translator

[![License: MITNC-1.0](https://img.shields.io/badge/License-MITNC--1.0-red.svg)](https://github.com/the-shop/mitnc/blob/main/LICENSE)

Recognizes alphaXiv paper URLs in Zotero Connector and delegates metadata and PDF retrieval to the installed official `arXiv.org` translator. No TeXlate code or browser-extension package is modified.

Supported routes: `/abs/`, `/overview/`, `/pdf/`; modern and legacy arXiv IDs, explicit positive version numbers, optional `.pdf`, trailing slash, query and fragment. Unsupported paths are not recognized. Import fails explicitly if the official translator is unavailable or returns missing title/authors/PDF.

Install `alphaXiv.js` in Zotero's `translators` data directory, then call `await Zotero.Translators.reinit()` in Zotero's Run JavaScript developer tool or restart Zotero. Refresh Connector translator metadata and reload the alphaXiv tab. Use the ordinary Save to Zotero toolbar action. Zotero Desktop must be running for this local translator.

Tests (Node managed by NVM): `node --test test.mjs`.

This local translator is not published to Zotero's upstream translator repository and is not available on other devices automatically. The official arXiv translator still owns publication enrichment and version-specific PDF URLs.

## License

[MITNC-1.0](LICENSE) (`LicenseRef-MITNC-1.0`) — MIT + NO CLAUDE License.
