# Use Somen in Astro

[Getting started](../README.md) · [API reference](api.md)

Install Somen in your Astro project.

```sh
npm install somenflow@alpha
```

## Markdown and MDX

Register the custom elements once in the layout that renders your article. Save this layout as `src/layouts/Article.astro`.

```astro
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width" />
    <title>{Astro.props.frontmatter.title}</title>
  </head>
  <body>
    <main><slot /></main>
    <script>import 'somenflow/register';</script>
  </body>
</html>
```

Save the following as `src/pages/request.md`. The same markup works in `src/pages/request.mdx` if your project uses the `@astrojs/mdx` integration. Use explicit closing tags in Markdown.

```md
---
layout: ../layouts/Article.astro
title: Request flow
---

The client sends a request to the server.

<flow-diagram label="Request flow" autoplay>
<flow-node name="client">Client</flow-node>
<flow-connection label="Request"></flow-connection>
<flow-node name="server">Server</flow-node>
</flow-diagram>
```

## JSON with the Content Layer API

To keep diagram data separate from the article, define a `diagrams` collection in `src/content.config.ts`. If you already export other collections, add `diagrams` alongside them.

```ts
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';

const diagrams = defineCollection({
  loader: glob({ base: './src/content/diagrams', pattern: '**/*.json' }),
});

export const collections = { diagrams };
```

Save this [Somen project](api.md#json-projects) as `src/content/diagrams/request-flow.json`.

```json
{
  "version": 1,
  "label": "Request flow",
  "autoplay": true,
  "nodes": [
    { "id": "client", "label": "Client" },
    { "id": "server", "label": "Server" }
  ],
  "connections": [
    { "id": "request", "from": "client", "to": "server", "label": "Request" }
  ]
}
```

In `src/pages/diagram.astro`, load the entry by its filename without the extension. Astro runs the frontmatter on the server and registers the custom elements in the browser.

```astro
---
import { getEntry } from 'astro:content';
import { parseDocument, toMarkup } from 'somenflow';

const entry = await getEntry('diagrams', 'request-flow');
if (!entry) throw new Error('Diagram not found');
const markup = toMarkup(parseDocument(entry.data));
---
<div set:html={markup} />
<script>import 'somenflow/register';</script>
```

Astro inserts `set:html` content without escaping it. Pass only the output of `toMarkup()`, which escapes labels and attributes after project validation.
