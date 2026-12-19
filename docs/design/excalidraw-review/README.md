# Opportunity Scout architecture review

When you need to comment on the Opportunity Scout architecture drawing, this small app opens it in Excalidraw on your own computer, so you can mark it up without sending it anywhere.

The drawing is `../opportunity-scout-architecture.excalidraw`. The app serves only on `127.0.0.1:4175`. The source drawing and your draft edits stay on this computer.

## Start

```sh
npm install
npm run dev
```

Open <http://127.0.0.1:4175/>. Use the Excalidraw tools to add comments or edit shapes.

- **Save review copy** downloads an editable `.excalidraw` snapshot and keeps a draft in this browser's local storage.
- **Reset to original** clears that browser draft.

## Review another drawing

Replace `public/architecture.excalidraw`, select **Reset to original**, then reload.

This folder is a review aid for maintainers. It is not part of the plugin package.
