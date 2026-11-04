import { mkdir, writeFile } from "node:fs/promises"
import { resolve } from "node:path"
import { chromium } from "playwright-core"
import { createServer } from "vite"

const PAGE = "scripts/export-unity.html"
const out = resolve(process.argv[2] ?? "export")

const server = await createServer({
  logLevel: "warn",
  server: { port: 0 },
  optimizeDeps: { entries: ["index.html", PAGE] },
})
await server.listen()
const browser = await chromium.launch({ channel: "chrome" })

try {
  const page = await browser.newPage()
  page.on("console", (m) => {
    if (m.type() === "warning" || m.type() === "error") console.warn(m.text())
  })
  page.on("pageerror", (e) => console.error(e))
  await page.goto(new URL(PAGE, server.resolvedUrls.local[0]).href)
  await page.waitForFunction(() => "vmapsExport" in window)
  const glb = Buffer.from(
    await page.evaluate(() => window.vmapsExport()),
    "base64"
  )
  await mkdir(out, { recursive: true })
  const file = resolve(out, "campus.glb")
  await writeFile(file, glb)
  console.log(`Wrote ${file} (${(glb.length / 1e6).toFixed(1)} MB)`)
} finally {
  await browser.close()
  await server.close()
}
