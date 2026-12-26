import { existsSync } from "node:fs";
import { join } from "node:path";

/** Add public/cv.pdf and its links appear in the header and in Contact. */
export const hasCv = () => existsSync(join(process.cwd(), "public/cv.pdf"));
