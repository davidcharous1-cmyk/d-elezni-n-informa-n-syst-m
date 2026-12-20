globalThis.__nitro_main__ = import.meta.url;
import { HTTPError, NodeResponse, serve } from "./_libs/h3+rou3+srvx.mjs";
import { H3Core, composeMiddleware, defineHandler, defineLazyEventHandler, toEventHandler } from "./_libs/h3.mjs";
import { createMatcherFromFind, headers, memoizeRouteRulesMatcher } from "./_libs/h33.mjs";
import { Readable } from "node:stream";
import { promises } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
//#region node_modules/.pnpm/nitro@3.0.261211-rc/node_modules/nitro/dist/runtime/internal/polyfills/fast-response.mjs
if (globalThis.Response !== NodeResponse) globalThis.Response = NodeResponse;
//#endregion
//#region node_modules/.pnpm/nitro@3.0.261211-rc/node_modules/nitro/dist/runtime/_libs/hookable.mjs
function e$2(t, n, r, i) {
	for (let a = r; a < t.length; a += 1) try {
		let r = i ? i.run(() => t[a](...n)) : t[a](...n);
		if (r && typeof r.then == `function`) return Promise.resolve(r).then(() => e$2(t, n, a + 1, i));
	} catch (e) {
		return Promise.reject(e);
	}
}
var t$1 = class {
	_hooks;
	constructor() {
		this._hooks = {};
	}
	hook(e, t) {
		return !e || typeof t != `function` ? () => {} : (this._hooks[e] = this._hooks[e] || [], this._hooks[e].push(t), () => {
			t &&= (this.removeHook(e, t), void 0);
		});
	}
	removeHook(e, t) {
		let n = this._hooks[e];
		if (n) {
			let r = n.indexOf(t);
			r !== -1 && n.splice(r, 1), n.length === 0 && (this._hooks[e] = void 0);
		}
	}
	callHook(t, ...n) {
		let r = this._hooks[t];
		if (r && r.length !== 0) return e$2(r.slice(), n, 0);
	}
};
//#endregion
//#region node_modules/.pnpm/nitro@3.0.261211-rc/node_modules/nitro/dist/runtime/_libs/ufo.mjs
String.fromCharCode;
var e$1 = /%2f/gi;
function t(e = ``) {
	try {
		return decodeURIComponent(`` + e);
	} catch {
		return `` + e;
	}
}
function n(n) {
	return t(n.replace(e$1, `%252F`));
}
var r = /\/$|\/\?|\/#/;
function a(e = ``, t) {
	return t ? r.test(e) : e.endsWith(`/`);
}
function o(e = ``, t) {
	if (!t) return (a(e) ? e.slice(0, -1) : e) || `/`;
	if (!a(e, !0)) return e || `/`;
	let n = e, r = ``, i = e.indexOf(`#`);
	i !== -1 && (n = e.slice(0, i), r = e.slice(i));
	let [o, ...s] = n.split(`?`);
	return ((o.endsWith(`/`) ? o.slice(0, -1) : o) || `/`) + (s.length > 0 ? `?${s.join(`?`)}` : ``) + r;
}
function c(e = ``) {
	return e.startsWith(`/`);
}
function l(e = ``) {
	return c(e) ? e : `/` + e;
}
//#endregion
//#region #nitro/virtual/public-assets-data
var public_assets_data_default = {
	"/assets/index-CIEcIhbr.css": {
		"type": "text/css; charset=utf-8",
		"etag": "\"24ct~yrXA329hciA2IND_4wTXBPwjNaOoyL0B_gpS-8VsHzQ\"",
		"mtime": "2026-12-20T21:52:06.540Z",
		"size": 70045,
		"path": "../public/assets/index-CIEcIhbr.css"
	},
	"/assets/index-NbepKdw-.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"ut85~rS0frY2eA3QMk61snV2uj1Hvfbliu0Oa08Bu8XdgmuA\"",
		"mtime": "2026-12-20T21:52:06.540Z",
		"size": 1012997,
		"path": "../public/assets/index-NbepKdw-.js"
	},
	"/consist-push.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"ih~b9LlUIZX9ETIeqL-IZ6pLyUrwcLXx_iwZ9uV5GOgsN8\"",
		"mtime": "2026-12-20T20:29:08.419Z",
		"size": 593,
		"path": "../public/consist-push.js"
	},
	"/consist.webmanifest": {
		"type": "application/manifest+json",
		"etag": "\"b1~Zc0YsJNmzzDR5hiP2UYPxieFWoXbf7oFsTvs2qGKM3Q\"",
		"mtime": "2026-12-20T20:29:08.420Z",
		"size": 353,
		"path": "../public/consist.webmanifest"
	},
	"/favicon.ico": {
		"type": "image/vnd.microsoft.icon",
		"etag": "\"2no9~p1p18xW77QHwM_2BMZWhcorPutY3iIk1KYYE5kZ9NKs\"",
		"mtime": "2026-12-20T19:57:50.673Z",
		"size": 89865,
		"path": "../public/favicon.ico"
	},
	"/placeholder.svg": {
		"type": "image/svg+xml",
		"etag": "\"35l~ZLrfeqvaC5YwuHAg_7YJXLhYzLz2azVcKqCLEGOVTTs\"",
		"mtime": "2026-12-20T19:57:50.676Z",
		"size": 3253,
		"path": "../public/placeholder.svg"
	},
	"/robots.txt": {
		"type": "text/plain; charset=utf-8",
		"etag": "\"5e~UnEMJh2FG8GtNWBAF4YvKoRE56DwLNe4tJ47qS5tTOo\"",
		"mtime": "2026-12-20T19:57:50.680Z",
		"size": 174,
		"path": "../public/robots.txt"
	},
	"/zeleznice.svg": {
		"type": "image/svg+xml",
		"etag": "\"bg~DGIguSWMe5lnr9rthnxhg7ekLC5lE0qB2JOvCQ5UWpE\"",
		"mtime": "2026-12-20T20:03:44.655Z",
		"size": 368,
		"path": "../public/zeleznice.svg"
	}
};
//#endregion
//#region #nitro/virtual/public-assets-node
var MAX_BUFFERED_SIZE = 2 ** 30;
function readAsset(id, range) {
	const path = resolve(dirname(fileURLToPath(globalThis.__nitro_main__)), public_assets_data_default[id].path);
	return (range || public_assets_data_default[id].size > MAX_BUFFERED_SIZE ? readStream(path, range) : promises.readFile(path)).catch((error) => {
		if (error?.code !== "ENOENT") throw error;
	});
}
async function readStream(path, range) {
	const handle = await promises.open(path);
	return Readable.toWeb(handle.createReadStream(range && {
		start: range.start,
		end: range.end
	}));
}
//#endregion
//#region #nitro/virtual/public-assets
var publicAssetBases = { "/assets/": { "maxAge": 31536e3 } };
function isPublicAssetURL(id = "") {
	return !!public_assets_data_default[id] || isPublicAssetBaseURL(id) || !!id && !!public_assets_data_default[(id.endsWith("/") ? id : id + "/") + "index.html"];
}
function isPublicAssetBaseURL(id = "") {
	for (const base in publicAssetBases) if (id.startsWith(base)) return true;
	return false;
}
function getAsset(id) {
	return public_assets_data_default[id];
}
var _exts = [
	"",
	".br",
	".gz",
	".zst"
];
var _INDEX = _exts.length;
var _servable;
function _getServable() {
	if (!_servable) {
		const servable = /* @__PURE__ */ new Map();
		for (const assetId in public_assets_data_default) {
			const plainId = assetId.replace(/\.(gz|br|zst)$/, "");
			const ext = _exts.indexOf(assetId.slice(plainId.length));
			_flag(servable, assetId, 1);
			if (ext) _flag(servable, plainId, 1 << ext);
			if (plainId.endsWith("/index.html")) {
				const dir = plainId.slice(0, -10);
				_flag(servable, dir, 1 << _INDEX + ext);
				if (dir !== "/") _flag(servable, dir.slice(0, -1), 1 << _INDEX + ext);
			}
		}
		_servable = servable;
	}
	return _servable;
}
function _flag(servable, id, flag) {
	servable.set(id, (servable.get(id) || 0) | flag);
}
function hasAsset(id = "") {
	return _getServable().has(id);
}
var _ENCODED = (1 << _INDEX) - 1 & -2;
var _ENCODED_MASK = _ENCODED | _ENCODED << _INDEX;
function hasEncodedVariants(id = "") {
	return !!((_getServable().get(id) || 0) & _ENCODED_MASK);
}
function resolveAsset(id, encodings) {
	const flags = _getServable().get(id);
	if (flags) for (const encoding of encodings) {
		const ext = _exts.indexOf(encoding);
		if (ext < 0) continue;
		if (flags & 1 << ext) return id + encoding;
		if (flags & 1 << _INDEX + ext) return (id.endsWith("/") ? id : id + "/") + "index.html" + encoding;
	}
}
//#endregion
//#region node_modules/.pnpm/nitro@3.0.261211-rc/node_modules/nitro/dist/runtime/internal/static.mjs
var METHODS = /* @__PURE__ */ new Set(["HEAD", "GET"]);
var Encodings = {
	br: ".br",
	gzip: ".gz",
	zstd: ".zst",
	identity: ""
};
var encodingsCache = /* @__PURE__ */ new Map();
var noCacheHeaders = { "cache-control": "no-store" };
var RANGE_RE = /^bytes=(\d*)-(\d*)$/i;
var static_default = defineHandler((event) => {
	if (event.req.method && !METHODS.has(event.req.method)) return;
	const path = l(o(event.url.pathname));
	let id = path.includes("%") ? n(path) : path;
	if (!hasAsset(id) && !isPublicAssetBaseURL(id)) return;
	const encodings = getEncodings(event.req.headers.get("accept-encoding") || "");
	const assetId = resolveAsset(id, encodings);
	const asset = assetId ? getAsset(assetId) : void 0;
	if (hasEncodedVariants(id)) {
		event.res.headers.append("Vary", "Accept-Encoding");
		event.res.errHeaders.append("Vary", "Accept-Encoding");
	}
	if (!asset) {
		if (isPublicAssetURL(id)) throw new HTTPError({
			status: 404,
			headers: noCacheHeaders
		});
		return;
	}
	id = assetId;
	if (asset.etag && !event.res.headers.has("ETag")) event.res.headers.set("ETag", asset.etag);
	if (asset.mtime && !event.res.headers.has("Last-Modified")) event.res.headers.set("Last-Modified", asset._lastModified ??= new Date(asset.mtime).toUTCString());
	const precondition = evaluatePreconditions(event.req.headers, asset);
	if (precondition === 412) throw new HTTPError({
		status: 412,
		headers: noCacheHeaders
	});
	if (precondition === 304) {
		event.res.status = 304;
		event.res.statusText = "Not Modified";
		return "";
	}
	if (asset.type) event.res.headers.set("Content-Type", asset.type);
	if (asset.encoding && !event.res.headers.has("Content-Encoding")) event.res.headers.set("Content-Encoding", asset.encoding);
	let range;
	if (!asset.encoding && asset.size > 0) {
		event.res.headers.set("Accept-Ranges", "bytes");
		const ifRange = event.req.headers.get("if-range");
		if (event.req.method === "GET" && (!ifRange || ifRange === asset.etag && !ifRange.startsWith("W/"))) range = parseRange(event.req.headers.get("range") || "", asset.size);
	}
	if (range === "unsatisfiable") throw new HTTPError({
		status: 416,
		headers: {
			...noCacheHeaders,
			"Content-Range": `bytes */${asset.size}`
		}
	});
	if (asset.size > 0 && !event.res.headers.has("Content-Length")) event.res.headers.set("Content-Length", asset.size.toString());
	const toBody = (data) => {
		assertAssetData(data);
		if (event.req.method === "HEAD" && data instanceof ReadableStream) data.cancel().catch(() => {});
		if (!range) return data;
		const length = range.end - range.start + 1;
		event.res.status = 206;
		event.res.headers.set("Content-Range", `bytes ${range.start}-${range.end}/${asset.size}`);
		event.res.headers.set("Content-Length", length.toString());
		return data instanceof Uint8Array && data.byteLength > length ? data.subarray(range.start, range.end + 1) : data;
	};
	const data = range ? readAsset(id, range) : readAsset(id);
	return typeof data?.then === "function" ? data.then(toBody) : toBody(data);
});
function assertAssetData(data) {
	if (data === null || data === void 0) throw new HTTPError({
		status: 404,
		headers: noCacheHeaders
	});
	return data;
}
function evaluatePreconditions(headers, asset) {
	const ifMatch = headers.get("if-match");
	if (ifMatch === null ? isModifiedSince(asset.mtime, headers.get("if-unmodified-since")) : !matchesETag(ifMatch, asset.etag, true)) return 412;
	const ifNoneMatch = headers.get("if-none-match");
	if (ifNoneMatch === null ? isModifiedSince(asset.mtime, headers.get("if-modified-since")) === false : matchesETag(ifNoneMatch, asset.etag, false)) return 304;
}
function matchesETag(header, etag, strong) {
	if (header.trim() === "*") return true;
	if (!etag || strong && etag.startsWith("W/")) return false;
	const opaque = etag.replace(/^W\//, "");
	return header.split(",").some((candidate) => {
		candidate = candidate.trim();
		return strong ? candidate === etag : candidate.replace(/^W\//, "") === opaque;
	});
}
function isModifiedSince(mtime, header) {
	if (!header) return;
	const since = Date.parse(header);
	const modified = Date.parse(mtime);
	if (Number.isNaN(since) || Number.isNaN(modified)) return;
	return Math.floor(modified / 1e3) * 1e3 > since;
}
function getEncodings(header) {
	let encodings = encodingsCache.get(header);
	if (!encodings) {
		encodings = parseAcceptEncoding(header);
		if (header.length > 256) return encodings;
		if (encodingsCache.size >= 64) encodingsCache.delete(encodingsCache.keys().next().value);
		encodingsCache.set(header, encodings);
	}
	return encodings;
}
function parseAcceptEncoding(header) {
	const weights = /* @__PURE__ */ new Map();
	for (const entry of header.split(",")) {
		const [name, ...parameters] = entry.split(";");
		const quality = parameters.map((parameter) => parameter.trim().split("=")).find(([key]) => key.trim().toLowerCase() === "q")?.[1];
		const weight = quality === void 0 ? 1 : Number.parseFloat(quality);
		const token = name.trim().toLowerCase();
		weights.set(token, Math.max(weights.get(token) ?? 0, Number.isNaN(weight) ? 1 : weight));
	}
	const encodings = Object.entries(Encodings).map(([name, ext]) => ({
		ext,
		weight: weights.get(name) ?? weights.get("*") ?? 0
	})).filter((entry) => entry.weight > 0).sort((a, b) => b.weight - a.weight).map((entry) => entry.ext);
	return encodings.includes("") ? encodings : [...encodings, ""];
}
function parseRange(header, size) {
	const match = RANGE_RE.exec(header);
	if (!match || size === 0) return;
	const [, startStr, endStr] = match;
	if (!startStr) {
		if (!endStr) return;
		const suffix = Number(endStr);
		if (suffix === 0) return "unsatisfiable";
		return {
			start: Math.max(size - suffix, 0),
			end: size - 1
		};
	}
	const start = Number(startStr);
	if (endStr && Number(endStr) < start) return;
	if (start >= size) return "unsatisfiable";
	return {
		start,
		end: endStr ? Math.min(Number(endStr), size - 1) : size - 1
	};
}
//#endregion
//#region #nitro/virtual/routing
var findRouteRules = /* @__PURE__ */ (() => {
	const $0 = {
		route: "/assets/**",
		rank: 0,
		rules: [{
			name: "headers",
			route: "/assets/**",
			handler: headers,
			options: { "cache-control": "public, max-age=31536000, immutable" }
		}]
	};
	return (m, p) => {
		let r = [];
		if (p.charCodeAt(p.length - 1) === 47) p = p.slice(0, -1);
		let s = p.split("/");
		let l = s.length;
		let _w;
		if (l > 1) {
			if (s[1] === "assets") r.push(l > 2 ? {
				data: $0,
				params: {
					"0": _w = p.slice(8),
					_: _w
				}
			} : {
				data: $0,
				params: {}
			});
		}
		return r.reverse();
	};
})();
var _lazy_f0ef83e20e643d31 = defineLazyEventHandler(() => import("./_...all_.mjs"));
var _lazy_3755f503d5305f04 = defineLazyEventHandler(() => import("./_...action_.mjs"));
var _lazy_abcd8e927c846524 = defineLazyEventHandler(() => import("./_2...action_.mjs"));
var _lazy_9cf4cd32ea906457 = defineLazyEventHandler(() => import("./_chunks/renderer-template.mjs"));
var findRoute = /* @__PURE__ */ (() => {
	const $0 = {
		route: "/api/auth/:all(.*)",
		handler: _lazy_f0ef83e20e643d31
	}, $1 = {
		route: "/api/consist/:action(.*)",
		handler: _lazy_3755f503d5305f04
	}, $2 = {
		route: "/api/employees/:action(.*)",
		handler: _lazy_abcd8e927c846524
	}, $3 = {
		route: "/**",
		handler: _lazy_9cf4cd32ea906457
	};
	return (m, p) => {
		let t = p.charCodeAt(p.length - 1) === 47;
		if (t) p = p.slice(0, -1);
		let s = p.split("/");
		let l = s.length;
		let _w;
		if (l > 1) {
			if (s[1] === "api") {
				if (l > 2) {
					if (s[2] === "auth") return l > 3 || t ? {
						data: $0,
						params: { "all": p.slice(10) }
					} : {
						data: $0,
						params: {}
					};
					else if (s[2] === "consist") return l > 3 || t ? {
						data: $1,
						params: { "action": p.slice(13) }
					} : {
						data: $1,
						params: {}
					};
					else if (s[2] === "employees") return l > 3 || t ? {
						data: $2,
						params: { "action": p.slice(15) }
					} : {
						data: $2,
						params: {}
					};
				}
			}
		}
		return l > 1 ? {
			data: $3,
			params: {
				"0": _w = p.slice(1),
				_: _w
			}
		} : {
			data: $3,
			params: {}
		};
	};
})();
var globalMiddleware = [toEventHandler(static_default)].filter(Boolean);
//#endregion
//#region node_modules/.pnpm/nitro@3.0.261211-rc/node_modules/nitro/dist/runtime/internal/error/utils.mjs
function createErrorHeaders(error, event, unhandled) {
	const headers = new Headers(unhandled ? {} : error.headers);
	const errHeaders = event.res?.errHeaders;
	if (errHeaders) for (const [name, value] of errHeaders) if (name === "set-cookie") headers.append(name, value);
	else headers.set(name, value);
	return headers;
}
//#endregion
//#region node_modules/.pnpm/nitro@3.0.261211-rc/node_modules/nitro/dist/runtime/internal/error/prod.mjs
var errorHandler = (error, event) => {
	const res = defaultHandler(error, event);
	return new NodeResponse(typeof res.body === "string" ? res.body : JSON.stringify(res.body, null, 2), res);
};
function defaultHandler(error, event) {
	const unhandled = error.unhandled ?? !HTTPError.isError(error);
	const { status = 500, statusText = "" } = unhandled ? {} : error;
	if (status === 404) {
		const url = event.url || new URL(event.req.url);
		const baseURL = "/";
		if (/^\/[^/]/.test(baseURL) && !url.pathname.startsWith(baseURL)) {
			const path = url.pathname === baseURL.slice(0, -1) ? "" : url.pathname.slice(1);
			return {
				status: 302,
				headers: new Headers({ location: `${baseURL}${path}${url.search}` })
			};
		}
	}
	const headers = createErrorHeaders(error, event, unhandled);
	headers.set("content-type", "application/json; charset=utf-8");
	return {
		status,
		statusText,
		headers,
		body: {
			error: true,
			...unhandled ? {
				status,
				unhandled: true
			} : typeof error.toJSON === "function" ? error.toJSON() : {
				status,
				statusText,
				message: error.message
			}
		}
	};
}
//#endregion
//#region #nitro/virtual/error-handler
var errorHandlers = [errorHandler];
async function error_handler_default(error, event) {
	for (const handler of errorHandlers) try {
		const response = await handler(error, event, { defaultHandler });
		if (response) return response;
	} catch (error) {
		console.error(error);
	}
}
//#endregion
//#region #nitro/virtual/app
function createNitroApp() {
	const captureError = (error, errorCtx) => {
		if (errorCtx?.event) {
			const errors = errorCtx.event.req.context?.nitro?.errors;
			if (errors) errors.push({
				error,
				context: errorCtx
			});
		}
	};
	const h3App = createH3App({ onError(error, event) {
		return error_handler_default(error, event);
	} });
	let appHandler = (req) => {
		req.context ||= {};
		req.context.nitro = req.context.nitro || { errors: [] };
		return h3App.fetch(req);
	};
	return {
		fetch: appHandler,
		h3: h3App,
		hooks: void 0,
		captureError
	};
}
function initNitroPlugins(app) {
	return app;
}
function createH3App(config) {
	const h3App = new H3Core(config);
	h3App["~findRoute"] = (event) => {
		event.context.routeRules = getRouteRules(event.req.method, event.url.pathname).routeRules;
		return findRoute(event.req.method, event.url.pathname);
	};
	h3App["~middleware"].push(createRouteRulesMiddleware());
	h3App["~middleware"].push(...globalMiddleware);
	h3App["~middleware"].push(createCacheRuleMiddleware());
	return h3App;
}
//#endregion
//#region node_modules/.pnpm/nitro@3.0.261211-rc/node_modules/nitro/dist/runtime/internal/app.mjs
var APP_ID = "default";
function useNitroApp() {
	let instance = useNitroApp._instance;
	if (instance) return instance;
	instance = useNitroApp._instance = createNitroApp();
	globalThis.__nitro__ = globalThis.__nitro__ || {};
	globalThis.__nitro__[APP_ID] = instance;
	initNitroPlugins(instance);
	return instance;
}
function useNitroHooks() {
	const nitroApp = useNitroApp();
	const hooks = nitroApp.hooks;
	if (hooks) return hooks;
	return nitroApp.hooks = new t$1();
}
function getRouteRules(method, pathname) {
	return matchRouteRules(method, pathname);
}
function createRouteRulesMiddleware() {
	const middleware = (event, next) => {
		const { rules, cache } = resolveRouteRuleChains(event.req.method, event.url.pathname);
		if (cache) event[kCacheRule] = cache;
		return rules ? rules(event, next) : next();
	};
	return markUntraced(middleware);
}
function createCacheRuleMiddleware() {
	const middleware = (event, next) => {
		const cache = event[kCacheRule];
		return cache ? cache(event, next) : next();
	};
	return markUntraced(middleware);
}
var _matchRouteRules;
function matchRouteRules(method, pathname) {
	return (_matchRouteRules ??= memoizeRouteRulesMatcher(createMatcherFromFind(findRouteRules)))(method, pathname);
}
var kCacheRule = /* @__PURE__ */ Symbol("nitro.cacheRule");
var _routeRuleChains = /* @__PURE__ */ new WeakMap();
function resolveRouteRuleChains(method, pathname) {
	const { matchedRules, routeRuleMiddleware } = matchRouteRules(method, pathname);
	if (routeRuleMiddleware.length === 0) return {};
	let chains = _routeRuleChains.get(routeRuleMiddleware);
	if (!chains) {
		const hasCache = !!matchedRules.cache?.handler;
		const rules = hasCache ? routeRuleMiddleware.slice(0, -1) : routeRuleMiddleware;
		chains = {
			rules: rules.length > 0 ? composeMiddleware(rules) : void 0,
			cache: hasCache ? routeRuleMiddleware.at(-1) : void 0
		};
		_routeRuleChains.set(routeRuleMiddleware, chains);
	}
	return chains;
}
function markUntraced(middleware) {
	middleware.__traced__ = true;
	return middleware;
}
//#endregion
//#region node_modules/.pnpm/nitro@3.0.261211-rc/node_modules/nitro/dist/runtime/_libs/croner.mjs
function e(e, t, n, r = 0, i = 0, a = 0, o = 0) {
	let s = e >= 0 && e < 100, c = Date.UTC(s ? e + 400 : e, t, n, r, i, a, o);
	return s ? c - 0xb7af85d9c00 : c;
}
e(1, 0, 1);
var D = (e) => (e < 10 ? `0` : ``) + e;
({
	everyMinute: `Every minute`,
	everySecond: `Every second`,
	everyXMinutes: (e) => `every ${e} minutes`,
	everyXSeconds: (e) => `every ${e} seconds`,
	everyXHours: (e) => `of every ${e} hours`,
	everyXMonths: (e) => `every ${e} months`,
	everyXYears: (e) => `every ${e} years`,
	timeOfDay: (e, t, n) => `${D(e)}:${D(t)}` + (n === void 0 ? `` : `:${D(n)}`),
	atTime: (e) => `At ${e}`,
	atTimeAndEveryXSeconds: (e, t) => `At ${e}, every ${t} seconds`,
	atTimeAtSecond: (e, t) => `At ${e}, at second ${t}`,
	atPhrase: (e) => `At ${e}`,
	onPhrase: (e) => `on ${e}`,
	inPhrase: (e) => `in ${e}`,
	secondPhrase: (e) => `second ${e}`,
	minutePhrase: (e) => `minute ${e}`,
	minutePastEveryHourPhrase: (e) => `${e} past every hour`,
	hourPhrase: (e) => `of hour ${e}`,
	everyPastPhrase: (e, t) => `${e} past ${t}`,
	pastHourPhrase: (e) => `hour ${e}`,
	yearPhrase: (e) => `year ${e}`,
	dayPhrase: (e) => `day ${e}`,
	lastDayOfMonth: `the last day of the month`,
	lastWeekdayOfMonth: `the last weekday of the month`,
	weekdayNearestDay: (e) => `the weekday nearest day ${e}`,
	lastDayOfWeekOfMonth: (e) => `the last ${e} of the month`,
	nthDayOfWeekOfMonth: (e, t) => `the ${e}${[
		`st`,
		`nd`,
		`rd`
	][e - 1] ?? `th`} ${t} of the month`,
	ifAlso: (e) => `(if it is also ${e})`,
	ifAlsoOneOf: (e) => `(if it is also one of: ${e})`,
	and: `and`,
	serialAnd: `, and`,
	or: `or`,
	dayNames: [
		`Sunday`,
		`Monday`,
		`Tuesday`,
		`Wednesday`,
		`Thursday`,
		`Friday`,
		`Saturday`
	],
	monthNames: [
		`January`,
		`February`,
		`March`,
		`April`,
		`May`,
		`June`,
		`July`,
		`August`,
		`September`,
		`October`,
		`November`,
		`December`
	]
}).timeOfDay;
//#endregion
//#region node_modules/.pnpm/nitro@3.0.261211-rc/node_modules/nitro/dist/runtime/internal/error/hooks.mjs
function _captureError(error, type) {
	console.error(`[${type}]`, error);
	useNitroApp().captureError?.(error, { tags: [type] });
}
function trapUnhandledErrors() {
	process.on("unhandledRejection", (error) => _captureError(error, "unhandledRejection"));
	process.on("uncaughtException", (error) => _captureError(error, "uncaughtException"));
}
//#endregion
//#region #nitro/virtual/server-entry
var serverEntryOptions = {};
//#endregion
//#region #nitro/virtual/tracing
var tracingSrvxPlugins = [];
//#endregion
//#region node_modules/.pnpm/nitro@3.0.261211-rc/node_modules/nitro/dist/runtime/internal/serve.mjs
function resolveServeOptions(opts) {
	const { port, hostname, tls, ...entryOptions } = serverEntryOptions;
	const env = globalThis.process?.env || {};
	const _parsedPort = Number.parseInt(env.NITRO_PORT || env.PORT || "");
	const cert = env.NITRO_SSL_CERT;
	const key = env.NITRO_SSL_KEY;
	const socketPath = env.NITRO_UNIX_SOCKET;
	const resolved = {
		...entryOptions,
		port: Number.isNaN(_parsedPort) ? port ?? 3e3 : _parsedPort,
		hostname: env.NITRO_HOST || env.HOST || hostname,
		tls: cert && key ? {
			cert,
			key
		} : tls,
		...opts,
		plugins: [...tracingSrvxPlugins, ...opts.plugins || []]
	};
	for (const runtime of [
		"node",
		"bun",
		"deno"
	]) if (entryOptions[runtime] && opts[runtime]) resolved[runtime] = {
		...entryOptions[runtime],
		...opts[runtime]
	};
	if (socketPath) {
		resolved.node = {
			...resolved.node,
			path: socketPath
		};
		resolved.bun = {
			...resolved.bun,
			unix: socketPath
		};
		resolved.deno = {
			...resolved.deno,
			path: socketPath
		};
	}
	return resolved;
}
//#endregion
//#region node_modules/.pnpm/nitro@3.0.261211-rc/node_modules/nitro/dist/runtime/internal/shutdown.mjs
function setupCloseHooks(server) {
	const closeServer = server.close.bind(server);
	let shutdown;
	let closeHooks;
	server.close = (closeActiveConnections) => {
		const closing = closeServer(closeActiveConnections);
		shutdown ??= callShutdownHooks({
			timeout: resolveShutdownTimeout(server),
			closing
		});
		return closing.finally(() => closeHooks ??= shutdown.then(callCloseHooks));
	};
}
async function callCloseHooks() {
	try {
		await useNitroHooks().callHook("close");
	} catch (error) {
		console.error("[nitro] Error while calling `close` hooks:", error);
	}
}
async function callShutdownHooks({ timeout, closing }) {
	const controller = new AbortController();
	let pending = 0;
	let timer;
	await new Promise((resolve) => {
		timer = setTimeout(() => {
			console.warn(`[nitro] Shutdown did not finish within ${timeout}ms.`);
			controller.abort();
			resolve();
		}, timeout);
		const waitUntil = (promise) => {
			pending++;
			Promise.resolve(promise).catch((error) => console.error("[nitro] Error while shutting down:", error)).finally(() => --pending || resolve());
		};
		waitUntil(closing.catch(() => {}));
		waitUntil(Promise.resolve(useNitroHooks().callHook("shutdown", {
			waitUntil,
			signal: controller.signal
		})));
	});
	clearTimeout(timer);
}
function resolveShutdownTimeout(server) {
	const config = server.options?.gracefulShutdown;
	return (typeof config === "object" && config.gracefulTimeout || Number.parseInt(globalThis.process?.env?.SERVER_SHUTDOWN_TIMEOUT || "") || 5) * 1e3;
}
//#endregion
//#region node_modules/.pnpm/nitro@3.0.261211-rc/node_modules/nitro/dist/presets/node/runtime/node-server.mjs
var server = serve(resolveServeOptions({ fetch: useNitroApp().fetch }));
server.ready().catch((error) => {
	console.error("[nitro] Failed to start server:", error);
	process.exit(1);
});
setupCloseHooks(server);
trapUnhandledErrors();
var node_server_default = {};
//#endregion
export { node_server_default as default };
