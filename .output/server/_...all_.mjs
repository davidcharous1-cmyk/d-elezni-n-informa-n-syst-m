import { defineHandler, getRequestURL } from "./_libs/h3.mjs";
import { createError, getRequestHeaders, readRawBody } from "./_libs/h32.mjs";
import { normalizeAuthCookieHeader } from "./_chunks/session.mjs";
//#region server/routes/api/auth/[...all].ts
var base = process.env.NEON_AUTH_BASE_URL;
var allowed = new Set([
	"accept",
	"accept-language",
	"authorization",
	"content-type",
	"cookie",
	"origin",
	"referer",
	"user-agent"
]);
var ____all__default = defineHandler(async (event) => {
	if (!base) throw createError({
		statusCode: 503,
		message: "Neon Auth není nakonfigurován."
	});
	const url = getRequestURL(event);
	const path = url.pathname.startsWith("/api/auth/") ? url.pathname.slice(9) : "/";
	if (![
		"/get-session",
		"/sign-out",
		"/request-password-reset",
		"/reset-password",
		"/verify-email",
		"/send-verification-email"
	].includes(path)) throw createError({
		statusCode: 404,
		message: "Použijte přihlášení osobním ID nebo registrační formulář."
	});
	const headers = new Headers();
	for (const [key, value] of Object.entries(getRequestHeaders(event))) if (value && allowed.has(key.toLowerCase())) headers.set(key, value);
	const http = url.protocol === "http:";
	const cookie = normalizeAuthCookieHeader(headers.get("cookie") ?? "", http);
	if (cookie) headers.set("cookie", cookie);
	else headers.delete("cookie");
	const body = ["GET", "HEAD"].includes(event.method) ? void 0 : await readRawBody(event, false);
	const upstream = await fetch(`${base.replace(/\/$/, "")}${path}${url.search}`, {
		method: event.method,
		headers,
		body,
		redirect: "manual"
	});
	const response = new Headers();
	for (const key of [
		"content-type",
		"location",
		"retry-after"
	]) {
		const value = upstream.headers.get(key);
		if (value) response.set(key, value);
	}
	response.set("cache-control", "no-store");
	for (let item of upstream.headers.getSetCookie()) {
		item = item.replace(/;[ ]*Domain=[^;]*/gi, "");
		if (http) {
			if (item.startsWith("__Secure-")) item = `__Secure_${item.slice(9)}`;
			if (item.startsWith("__Host-")) item = `__Host_${item.slice(7)}`;
			item = item.split(";").filter((part) => !["secure", "partitioned"].includes(part.trim().toLowerCase())).map((part) => part.trim().toLowerCase() === "samesite=none" ? " SameSite=Lax" : part).join(";");
		}
		response.append("set-cookie", item);
	}
	return new Response(upstream.body, {
		status: upstream.status,
		headers: response
	});
});
//#endregion
export { ____all__default as default };
