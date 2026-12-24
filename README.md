# Only Connect

A browser-based Only Connect quiz app with question rounds, connecting walls, missing vowels, and team scoring.

## Run the app

From the project directory, start a local static server:

```sh
npx serve .
```

Open the local URL printed by `serve` in your browser.
The app starts at `index.html`.

## Development

For automatic reloads while editing, open the project in VS Code and use the **Live Server** extension to launch `index.html`.

## Tests

Run the test suite with:

```sh
npm test
```

## Episode data

To load another episode, put its JSON file somewhere the server can serve and add its path as the `episode` query parameter in the browser URL.
For example, open `http://localhost:3000/?episode=./data/my-episode.json` (use the local URL and port printed by your server).
The app fetches that URL and expects the response to be valid JSON.
