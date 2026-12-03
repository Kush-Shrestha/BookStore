# Build report: frontend-lab

## Before (single bundle, no code splitting)

| Metric | Value |
|---|---|
| JS files | 1 |
| Total JS | 307.90 kB |
| Total gzip (JS) | 96.45 kB |
| Largest chunk | index-*.js (307.90 kB) |
| CSS | 13.74 kB (gzip 3.68 kB) |

## After (route-based lazy loading + manual chunks)

| Metric | Value |
|---|---|
| JS files | 13 |
| Total JS | about 324 kB (sum of the chunk list below) |
| Total gzip (JS) | about 108 kB |
| Largest chunk | react-vendor-*.js (249.14 kB, gzip 79.06 kB) |
| First load (entry + shared) | index, react-vendor, query, rolldown-runtime |
| CSS | 13.78 kB (gzip 3.69 kB) |

The total went up slightly because each chunk carries its own runtime and module overhead. The first page downloads only the shared code, and each page arrives when it is opened. That is the goal of splitting.

## Chunk map

| File | Size (kB) | Gzip (kB) | Holds |
|---|---|---|---|
| react-vendor-*.js | 249.14 | 79.06 | React, React DOM, React Router |
| query-*.js | 43.53 | 13.23 | TanStack Query |
| index-*.js | 6.38 | 2.59 | App shell, Layout, routes |
| Users-*.js | 6.93 | 2.89 | Users page |
| Home-*.js | 2.13 | 0.95 | Home page |
| UserDetail-*.js | 1.06 | 0.56 | User detail page |
| Login-*.js | 1.18 | 0.66 | Login page |
| Profile-*.js | 0.35 | 0.25 | Profile page |
| NotFound-*.js | 0.30 | 0.24 | 404 page |
| useUsers-*.js | 0.52 | 0.38 | Users data hook |
| rolldown-runtime-*.js | 0.59 | 0.36 | Module loader |

## Top 3 offenders (from the treemap)

The treemap (`dist/stats.html`) reports rendered module sizes before minification. Those numbers are larger than the shipped chunk sizes above, so they are used only to rank modules, not for the totals.

| Module | Size in stats.html | Action | Reason |
|---|---|---|---|
| react-dom-client.production.js | 517.13 KB rendered (96.77 KB gzip), 69.49% of treemap | Accept | Needed on every page; cached long-term |
| TanStack Query (query chunk) | 43.53 kB shipped | Accept | Every data page uses it |
| react-router (chunk-YDNE64FV.mjs) | inside react-vendor | Accept | Routing is needed on every page |

## Treemap

Screenshot taken from `dist/stats.html`, root view, with `react-vendor` and `query` as the largest chunks.

## Webpack mapping (explanation only, not a working setup)

```js
// webpack.config.js (explanation only)
module.exports = {
  entry: './src/main.jsx',
  output: { filename: '[name].[contenthash].js', clean: true },
  optimization: { splitChunks: { chunks: 'all' } },
  module: { rules: [{ test: /\.jsx?$/, use: 'babel-loader' }, { test: /\.css$/, use: ['style-loader', 'css-loader'] }] },
};
```

`entry` is the starting file, `output` names the files with a content hash, and `splitChunks` pulls shared libraries into their own chunks. Vite's `manualChunks` expresses the vendor split directly.

## Cache note

File names contain a content hash (for example `react-vendor-FLnkpoJL.js`). The name changes only when the code changes, so the server can send `Cache-Control: immutable` and the browser keeps the file for a year. This links to 1.6, where caching headers are configured.