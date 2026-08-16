# Prime Archive

A static multi-page frontend project for a personal games-played collection.

## Pages

- `pages/index.html` - landing/home page
- `pages/collection.html` - searchable and filterable cover shelf
- `pages/stats.html` - platform, year, and timeline dashboard
- `pages/about.html` - project note and editing guide
- `pages/contact.html` - static contact page with email form and links
- `pages/editor.html` - password-gated browser data editor

## Project Structure

- `css/styles.css` - shared visual design
- `js/data.js` - game count and game entries
- `js/shared.js` - shared UI helpers
- `js/home.js` - home page rendering
- `js/collection.js` - collection filters and sorting
- `js/stats.js` - stats page charts and timeline
- `js/editor.js` - password gate and browser data editor
- `js/contact.js` - contact form mailto composer
- `js/router.js` - SPA navigation and page initialization

## Editor Password

The default editor password is:

```text
prime138
```

This is a static frontend password gate. It hides the editor from casual access, but it is not server-grade security because the password lives in frontend JavaScript.

## Adding Covers

Create a `covers` folder beside the `pages` directory, drop images inside it, then add a `cover` field in `js/data.js`.

Example:

```js
{ title:"God of War II", platform:"Console", year:2007, cover:"covers/god-of-war-2.jpg" }
```
