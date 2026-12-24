import { readFileSync } from 'node:fs'
import { accountingApi } from './apiEngine'

let request: unknown
try {
  request = JSON.parse(readFileSync(0, 'utf8'))
} catch {
  process.stdout.write(JSON.stringify({ status: 422, body: { message: 'Permintaan JSON tidak valid.' } }))
}
if (request !== undefined) {
  process.stdout.write(JSON.stringify(accountingApi(request as Parameters<typeof accountingApi>[0])))
}
