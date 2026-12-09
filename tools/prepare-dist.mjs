import { readdir, rm } from "node:fs/promises";
import { join } from "node:path";

const dist = join(process.cwd(), "dist");

// Never ship secrets, database dumps, or personal certificate files to public_html.
await rm(join(dist, "api", "config.php"), { force: true });
await rm(join(dist, "uploads", "document", "certificates"), { recursive: true, force: true });

for (const file of await readdir(join(dist, "api")).catch(() => [])) {
    if (/\.(sql|zip|bak|log)$/i.test(file)) await rm(join(dist, "api", file), { force: true });
}

// Local JSON seed data is only used by `npm run dev`. Keep the folder's .htaccess
// (deny all) but never overwrite live CMS storage on the server.
for (const file of await readdir(join(dist, "storage")).catch(() => [])) {
    if (file !== ".htaccess") await rm(join(dist, "storage", file), { force: true });
}

// Fail the build loudly if anything sensitive slipped through.
const leaks = [];
async function scan(dir) {
    for (const entry of await readdir(dir, { withFileTypes: true }).catch(() => [])) {
        const path = join(dir, entry.name);
        if (entry.isDirectory()) await scan(path);
        else if (/(^config\.php$|\.sql$|\.zip$|^\.env)/i.test(entry.name)) leaks.push(path);
    }
}
await scan(dist);
if (leaks.length) {
    console.error("Refusing to finish: sensitive files found in dist/:\n" + leaks.join("\n"));
    process.exit(1);
}
console.log("dist/ is clean: no config.php, SQL dumps, or certificates.");
