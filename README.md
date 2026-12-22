# NextPress

A Next.js CMS with a visual no-code builder. Install the Next.js app, open it in the browser, and build pages without writing code.

## Install

```bash
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

On first visit the app sends you to `/install`. Create the site title and admin account there. After install:

- Public site: `/`
- Builder admin: `/admin`
- Visual editor: `/admin/builder/[page-id]`

The builder, login, and published pages are all served by Next.js.

## How it works

1. Install and run this Next.js project.
2. Complete the in-browser installer.
3. Sign in at `/admin`.
4. Open a page in the builder, add blocks, and publish.
5. Next.js renders the published pages for visitors.

Content is stored in the local `data/` folder. Uploaded images go to `public/uploads/`.

## Scripts

```bash
npm run dev
npm run build
npm start
```

## License

[MIT](LICENSE)
