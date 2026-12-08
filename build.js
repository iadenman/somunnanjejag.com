const fs = require("fs");
const path = require("path");

const ROOT_DIR = __dirname;
const PARTIALS_DIR = path.join(ROOT_DIR, "partials");

const headerContent = fs.readFileSync(path.join(PARTIALS_DIR, "header.part"), "utf8").trim();
const footerContent = fs.readFileSync(path.join(PARTIALS_DIR, "footer.part"), "utf8").trim();

const TARGET_DIRS = ["guide", "articles"];

function replaceBlock(html, startMarker, endMarker, replacement) {
  const startIdx = html.indexOf(startMarker);
  const endIdx = html.indexOf(endMarker);

  if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
    return (
      html.slice(0, startIdx + startMarker.length) +
      "\n" +
      replacement +
      "\n  " +
      html.slice(endIdx)
    );
  }
  return html;
}

function processHtmlFile(filePath) {
  let html = fs.readFileSync(filePath, "utf8");
  html = replaceBlock(html, "<!-- HEADER -->", "<!-- /HEADER -->", headerContent);
  html = replaceBlock(html, "<!-- FOOTER -->", "<!-- /FOOTER -->", footerContent);
  fs.writeFileSync(filePath, html, "utf8");
}

function walkAndUpdate(dirPath) {
  if (!fs.existsSync(dirPath)) return;
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      walkAndUpdate(fullPath);
    } else if (entry.name.endsWith(".html")) {
      processHtmlFile(fullPath);
    }
  }
}

for (const rootHtml of ["index.html", "support.html"]) {
  const p = path.join(ROOT_DIR, rootHtml);
  if (fs.existsSync(p)) processHtmlFile(p);
}

for (const subDir of TARGET_DIRS) {
  walkAndUpdate(path.join(ROOT_DIR, subDir));
}

console.log("Updated HTML files in place without creating dist/.");