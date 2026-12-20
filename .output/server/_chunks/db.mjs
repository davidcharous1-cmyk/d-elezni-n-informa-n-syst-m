import { ys } from "../_libs/neondatabase__serverless.mjs";
//#region server/utils/db.ts
var sql = ys(process.env.DATABASE_URL);
//#endregion
export { sql };
