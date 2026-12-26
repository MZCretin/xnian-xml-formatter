# XML Formatter

Format XML with spaces or tabs and check whether its tags are well formed. Copy the indented result or download XML locally.

**[Try the live online demo](https://xnian.app/text/xml-formatter/?utm_source=github&utm_medium=referral&utm_campaign=xml_formatter)**

## Run locally

Requires Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Open http://localhost:4321/. Use `npm run build` to generate a static site in `dist/`.

## How to use this tool

1. **Try it.** Paste XML without a DOCTYPE. Use up to 300000 characters and select the indentation style. This does not validate a schema.

## Frequently asked questions

### Why are some elements left on one line?

Adding indentation to mixed text and elements can change the text. These sections and CDATA are left alone.

## License

[MIT](LICENSE). Third-party npm packages retain their own licenses.
