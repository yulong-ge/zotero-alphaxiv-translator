{
	"translatorID": "c91b0b9a-72d5-48c3-a0ec-f55f7eca12d7",
	"translatorType": 4,
	"label": "alphaXiv",
	"creator": "Yulong Ge",
	"target": "^https?://(?:www\\.)?alphaxiv\\.org/(?:abs|overview|pdf)/",
	"minVersion": "6.0",
	"maxVersion": null,
	"priority": 90,
	"inRepository": false,
	"browserSupport": "gcsibv",
	"lastUpdated": "2026-11-15 00:00:00"
}

function arxivID(url) {
	// Match the whole path so article subroutes cannot become malformed API IDs.
	let match = url.match(/^https?:\/\/(?:www\.)?alphaxiv\.org\/(?:abs|overview|pdf)\/((?:\d{4}\.\d{4,5}|[a-z-]+(?:\.[A-Z]{2})?\/\d{7})(?:v[1-9]\d*)?)(?:\.pdf)?\/?(?:[?#].*)?$/);
	return match ? match[1] : null;
}

function detectWeb(doc, url) {
	return arxivID(url) ? "preprint" : false;
}

async function doWeb(doc, url) {
	let id = arxivID(url);
	if (!id) throw new Error("alphaXiv: unsupported paper URL: " + url);
	let translator = Zotero.loadTranslator("web");
	translator.setTranslator("ecddda2e-4fc6-4aea-9f17-ef3b56d7377a");
	translator.setDocument(doc);
	translator.setHandler("itemDone", function (obj, item) {
		if (!item.title || !item.creators.length) {
			throw new Error("alphaXiv: arXiv returned incomplete metadata for " + id);
		}
		if (!item.attachments.some(attachment => attachment.mimeType === "application/pdf" && attachment.url)) {
			throw new Error("alphaXiv: arXiv returned no PDF attachment for " + id);
		}
		item.complete();
	});
	let arxiv = await translator.getTranslatorObject();
	if (!arxiv || typeof arxiv.doWeb !== "function") {
		throw new Error("alphaXiv: official arXiv.org translator is unavailable");
	}
	await arxiv.doWeb(doc, "https://arxiv.org/abs/" + id);
}
