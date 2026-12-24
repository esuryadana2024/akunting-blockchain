import { bookkeepingPages } from './bookkeeping'
import { masterPages, settingsPages } from './master'
import { reportPages } from './reporting'
import { tradingPages } from './trading'
import type { PageDefinition } from './model'

export const modulePages: Record<string, PageDefinition> = {
  ...masterPages,
  ...tradingPages,
  ...bookkeepingPages,
  ...reportPages,
  ...settingsPages,
  'master-aset': bookkeepingPages['daftar-aset']
}
