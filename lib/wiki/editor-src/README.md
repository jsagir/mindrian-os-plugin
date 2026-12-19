# Wiki editor source (the one build step)

When you change the wiki's article editor, you rebuild it here, by hand, and commit the result. Nobody else ever runs a bundler.

## Why this folder exists

The wiki server is CommonJS with no build step. It only serves files. The article editor is BlockNote, which is React, which needs bundling. So the whole build lives in this one folder, and only the compiled result leaves it.

Think of it like a printed map. You draw it once, print it, and hand out copies. The browser gets one prebuilt file, committed to the repo and served as a static asset. The wiki never builds anything when it starts.

This is the only place in the plugin with a build step. The folder is excluded from the npm package (`!lib/wiki/editor-src` in the root `files` list).

## Rebuild

```bash
cd lib/wiki/editor-src
npm install        # once, or after a dependency change
npm run build      # writes ../editor-dist/wiki-editor.js and wiki-editor.css
```

Commit the two files in `lib/wiki/editor-dist/`. They are checked in like any other static asset. Do not commit `node_modules/` here (the root `.gitignore` covers it). Do commit `package-lock.json`: it pins the supply chain.

## Rule: nothing leaks into the root package.json

`react`, `react-dom`, `@blocknote/*`, `esbuild`, `pdfmake` and `docx` belong only to this folder's `package.json`. Never add them to the plugin's root `package.json`. The plugin ships CommonJS with no build step on the user's machine, and its dependency tree stays small. If one of these appears in the root manifest, that is a regression.

The three `@blocknote/*` packages are pinned exactly to `0.51.4`, with no caret. The promise that Markdown survives a round trip through the editor byte for byte was checked against that version. A silent minor update would void the check. Do not loosen the pins without checking again.

## If hot reload is ever needed

Vite library mode is the fallback, and only if live reload while editing widgets becomes a real need. For now a plain esbuild run is the simplest thing that works.
