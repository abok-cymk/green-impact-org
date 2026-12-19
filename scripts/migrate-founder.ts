import { readFile } from "node:fs/promises"
import { createClient } from "@libsql/client"

async function main() {
  const url = process.env.TURSO_DATABASE_URL
  if (!url) throw new Error("TURSO_DATABASE_URL is required")
  const client = createClient({ url, authToken: process.env.TURSO_AUTH_TOKEN })
  try {
    const sql = await readFile(new URL("../migrations/002_founder.sql", import.meta.url), "utf8")
    const statements = sql.split("\n").filter((line) => !line.trimStart().startsWith("--"))
      .join("\n").split(";").map((statement) => statement.trim()).filter(Boolean)
    const tx = await client.transaction("write")
    try {
      const columns = await tx.execute("PRAGMA table_info(testimonials)")
      const names = new Set(columns.rows.map((row) => String(row.name)))
      for (const statement of statements) {
        const column = /^ALTER TABLE testimonials ADD COLUMN (\w+)/i.exec(statement)?.[1]
        if (column && names.has(column)) continue
        await tx.execute(statement)
        if (column) names.add(column)
      }
      await tx.commit()
    } catch (error) {
      await tx.rollback()
      throw error
    } finally {
      tx.close()
    }
  } finally {
    client.close()
  }
}

void main().catch((error: unknown) => {
  console.error(error)
  process.exitCode = 1
})
