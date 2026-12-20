import { HTTPResponse } from "../_libs/h3+rou3+srvx.mjs";
//#region #nitro/virtual/renderer-template
var rendererTemplate = () => new HTTPResponse("<!doctype html>\r\n<html lang=\"cs\">\r\n  <head>\r\n    <meta charset=\"UTF-8\" />\r\n    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\" />\r\n    <meta name=\"theme-color\" content=\"#003B71\" />\r\n    <meta name=\"description\" content=\"Přehled agend železničního informačního systému.\" />\r\n    <link rel=\"icon\" href=\"/zeleznice.svg\" type=\"image/svg+xml\" />\r\n    <link rel=\"manifest\" href=\"/consist.webmanifest\" />\r\n    <link rel=\"preconnect\" href=\"https://fonts.googleapis.com\" />\r\n    <link rel=\"preconnect\" href=\"https://fonts.gstatic.com\" crossorigin />\r\n    <link href=\"https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap\" rel=\"stylesheet\" />\r\n    <title>ČD – Železniční informační systém</title>\r\n    <script type=\"module\" crossorigin src=\"/assets/index-NbepKdw-.js\"><\/script>\n    <link rel=\"stylesheet\" crossorigin href=\"/assets/index-CIEcIhbr.css\">\n  </head>\r\n\r\n  <body>\r\n    <div id=\"root\"></div>\r\r\n  </body>\r\n</html>\r\n", { headers: { "content-type": "text/html; charset=utf-8" } });
//#endregion
//#region node_modules/.pnpm/nitro@3.0.261211-rc/node_modules/nitro/dist/runtime/internal/routes/renderer-template.mjs
function renderIndexHTML(event) {
	return rendererTemplate(event.req);
}
//#endregion
export { renderIndexHTML as default };
