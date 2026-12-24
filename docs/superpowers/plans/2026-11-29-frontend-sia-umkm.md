# Front-end SIA UMKM Implementation Plan

> For agentic workers, use superpowers:test-driven-development and verify each independent module against the shared interfaces.

**Goal** Build all requested Vue pages and connect them through a browser-local accounting simulation.

**Architecture** A Vue Router layout hosts the dashboard and configuration-driven module pages. The demo store commits changes atomically to a versioned snapshot, with explicit stock and double-entry journal transactions. Each module owns its page definitions and validations.

**Tech stack** Vue 3, Vue Router, Vite, TypeScript, Vitest, and browser localStorage.

**Spec** [Frontend SIA UMKM design](../specs/2026-11-29-frontend-sia-umkm-design.md)

## Global constraints

- Indonesian copy, IDR, local demo only, and no Laravel changes.
- All nine menu groups and each specified page have stable direct links.
- Maintain distinct records, inventory movements, balanced journal entries, and activity history. Roll back a whole draft on validation or save failure.
- Work in the supplied workspace because Git metadata and worktrees are unavailable.

## Review focus

- Two invoices for one order succeed within quantities ordered and an excess invoice is rejected.
- Payments and returns preserve the remaining invoice balance and any customer credit.
- Partial purchase receipts, physical counts, and production update warehouse-specific stock without overdraw.
- Closed accounting periods reject posting. Journals reject unbalanced or invalid entries.
- Invalid or incompatible backup imports preserve the current data. Dashboard and reports derive amounts from the same snapshot.

## Tasks

- [x] Build the shared model and storage in `src/accounting/model.ts` and `store.ts`. Prove balanced journal posting, period guards, stock overdraw, rollback, and restore validation with `model.spec.ts`.
- [x] Build navigation metadata, the responsive app shell, and the dashboard at `/`. Verify unique route paths, menu coverage, keyboard behavior, and derived totals. Update the Vue Router and App entry points.
- [x] Build master and settings pages with purpose-specific fields. Verify product composition, account references, period settings, backup validation, and CSV formula escaping.
- [x] Build sales, purchases, and inventory page definitions in the trading domain. Test quantity limits, partial invoice payments, credits, receipt and billing linkage, stock count, and production with real demo data operations.
- [x] Build journal, cash, period closing, and fixed asset pages in the bookkeeping domain. Test balanced entries, cash transfer, reconciliation, and asset lifecycle.
- [x] Build shared form/report rendering in `ModulePage.vue` and reports from stock movements, transaction records, and journal lines. Verify date/item/warehouse filtering, CSV serialization, and print pagination.
- [x] Run the entire Vitest suite and Vite build, exercise representative paths on desktop and mobile, and request independent review of the integrated changes.

47 tests pass. Chrome verified navigation, keyboard focus, responsive layout, and browser persistence. Strict Vue type checking passes for the accounting module. The full template type check encounters pre-existing errors and exhausts the default Node heap.
