// 빌드한 /print/(전체본)와 /print-summary/(요약본)를 로컬 Chrome 으로 A4 PDF 로 저장한다.
// 쓰는 법: npm run pdf  (Chrome 이 기본 위치에 없으면 CHROME_PATH 로 지정)
// 결과는 public/ 에 두어 사이트의 다운로드 링크(/portfolio.pdf·/portfolio-summary.pdf)로 함께 배포된다.
// 지원처별 PDF: PDF_OUT=<경로> 로 전체본 하나만 그 위치에 저장하고 PRINT_CASES·PRINT_HIDE 로 내용을 고른다 (print.astro 참고).
import { execFile, execFileSync } from "node:child_process";
import { promisify } from "node:util";
import { createServer } from "node:http";
import { readFileSync, statSync } from "node:fs";
import { extname, join, resolve } from "node:path";

const chrome =
    process.env.CHROME_PATH ??
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const targets = process.env.PDF_OUT
    ? [["/print/", process.env.PDF_OUT]]
    : [
          ["/print/", "public/portfolio.pdf"],
          ["/print-summary/", "public/portfolio-summary.pdf"],
      ];
const types = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css",
    ".js": "text/javascript",
    ".svg": "image/svg+xml",
    ".webp": "image/webp",
    ".png": "image/png",
    ".jpg": "image/jpeg",
};

execFileSync("npx", ["astro", "build"], { stdio: "inherit" });

// 페이지가 /_astro/·/image/ 를 절대 경로로 읽으므로 file:// 대신 dist 를 잠깐 서버로 띄운다
const server = createServer((req, res) => {
    let path = join(
        "dist",
        decodeURIComponent(new URL(req.url, "http://x").pathname),
    );
    if (path.endsWith("/")) path += "index.html";
    try {
        res.writeHead(200, {
            "content-type": types[extname(path)] ?? "application/octet-stream",
        });
        res.end(readFileSync(path));
    } catch {
        res.writeHead(404).end();
    }
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));

try {
    for (const [page, file] of targets) {
        const out = resolve(file);
        // 동기 실행은 이벤트 루프를 막아 위 서버가 Chrome 요청에 답하지 못한다
        await promisify(execFile)(chrome, [
            "--headless",
            "--disable-gpu",
            "--no-pdf-header-footer",
            `--print-to-pdf=${out}`,
            `http://127.0.0.1:${server.address().port}${page}`,
        ]);
        console.log(
            `${out} (${(statSync(out).size / 1024 / 1024).toFixed(2)} MB)`,
        );
    }
} finally {
    server.close();
}
