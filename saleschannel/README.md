# Shopify sales channel (archived)

The Node/Koa Shopify app that let retailers publish products from their Shopify store to Fitscene,
with its Redis session store. It ran on the old production server and is not part of the local Docker setup.

**Archived and unmaintained. Do not deploy it.**

- Its dependencies are pinned to 2021–2022 versions with known vulnerabilities, including critical ones
  in `next`, `koa` and `mongodb`. Shopify has since deprecated the `@shopify/koa-shopify-*` libraries
  it is built on, so updating it would mean rewriting it.
- Some database queries are built by string concatenation and are open to SQL injection.

It is kept for reference only.
