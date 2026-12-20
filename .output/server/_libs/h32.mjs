import { HTTPError, NullProtoObj, hasProp, limitRequestBody } from "./h3+rou3+srvx.mjs";
//#region node_modules/.pnpm/h3@2.1.2_crossws@0.4.17_srvx@1.0.11__ocache@0.3.3/node_modules/h3/dist/h3.mjs
function parseURLEncodedBody(body) {
	return collectEntries(new URLSearchParams(body).entries());
}
function parseFormData(form) {
	return collectEntries(form.entries());
}
function collectEntries(entries) {
	const parsed = new NullProtoObj();
	for (const [key, value] of entries) if (hasProp(parsed, key)) {
		if (!Array.isArray(parsed[key])) parsed[key] = [parsed[key]];
		parsed[key].push(value);
	} else parsed[key] = value;
	return parsed;
}
async function readBody(event, options) {
	const mediaType = (event.req.headers.get("content-type") || "").split(";", 1)[0].trim().toLowerCase();
	const type = options?.type;
	if (type === "formData") {
		let form;
		try {
			form = await event.req.formData();
		} catch (error) {
			if (HTTPError.isError(error)) throw error;
			throw new HTTPError({
				status: 400,
				statusText: "Bad Request",
				message: "Invalid form data body"
			});
		}
		return parseFormData(form);
	}
	if (!type && mediaType === "multipart/form-data") throw new HTTPError({
		status: 415,
		statusText: "Unsupported Media Type",
		message: "Multipart bodies are not supported"
	});
	const text = await event.req.text();
	if (type === "text") return text;
	if (!text) return;
	if (type === "urlencoded" || !type && mediaType === "application/x-www-form-urlencoded") return parseURLEncodedBody(text);
	try {
		return JSON.parse(text);
	} catch {
		throw new HTTPError({
			status: 400,
			statusText: "Bad Request",
			message: "Invalid JSON body"
		});
	}
}
function assertBodySize(event, limit) {
	const req = event.req;
	if (!req.body) return;
	const contentLength = req.headers.get("content-length");
	if (contentLength) {
		if (req.headers.get("transfer-encoding")) throw new HTTPError({ status: 400 });
		if (+contentLength > limit) throw bodyTooLargeError(limit);
	}
	event.req = limitRequestBody(req, limit, { createError: () => bodyTooLargeError(limit) });
}
function bodyTooLargeError(limit) {
	return new HTTPError({
		status: 413,
		statusText: "Request Entity Too Large",
		message: `Request body size exceeds the limit of ${limit} bytes`
	});
}
function createError(arg1, arg2) {
	return new HTTPError(arg1, arg2);
}
function getRequestHeader(event, name) {
	return event.req.headers.get(name) || void 0;
}
function getRequestHeaders(event) {
	return Object.fromEntries(event.req.headers.entries());
}
function readRawBody(event, encoding = "utf8") {
	return encoding ? event.req.text() : event.req.arrayBuffer().then((r) => new Uint8Array(r));
}
function setResponseHeader(event, name, value) {
	if (Array.isArray(value)) {
		event.res.headers.delete(name);
		for (const valueItem of value) event.res.headers.append(name, valueItem);
	} else event.res.headers.set(name, value);
}
//#endregion
export { assertBodySize, createError, getRequestHeader, getRequestHeaders, readBody, readRawBody, setResponseHeader };
