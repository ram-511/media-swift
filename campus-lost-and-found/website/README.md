# Campus Lost & Found

**Project by Mehek and Ram** · Website name: **Find It**

A small, beginner-friendly website project for a college lab demonstration. It gives students one place to report a lost item, post something they found, search campus listings, and submit a claim. A moderator reviews posts and claims.

## What is included

- Report a lost or found item with its name, category, description, date, location, contact details, and an optional photo.
- Browse recent posts and search by name, description, location, or category.
- Filter by lost/found, category, and open/returned status.
- Open a listing to see its details and send a claim for a found item.
- Review new posts and claims in the moderator view; approve, decline, or mark an item returned.
- Responsive layout for phones and larger screens.
- Sample campus listings that load the first time the site opens.

## Run the website

This is a regular website made with HTML, CSS, and JavaScript. It has no package install or build step.

1. Open the project folder.
2. Start a simple local web server in this folder. With Python installed, run the following in PowerShell:

   py -m http.server 8000

3. Open http://localhost:8000 in a browser.

You can also open index.html directly, though using a local server is more consistent across browsers.

## Lab demonstration

1. Browse the sample listings and search for “earbud” or filter to “Lost items.”
2. Choose **Report an item**, fill in the form, and submit it. A new post waits for review.
3. Open **Admin review** and enter the demo code **admin123**.
4. Approve the report and return to **Browse items** to see it appear.
5. Open a found listing and send a claim with a detail that can identify the item.
6. Return to **Admin review** and approve the claim. The listing moves to “Returned items.”
7. Use **Restore sample demo data** if you want to begin the demonstration again.

## Project modules

- index.html — page structure, navigation, footer, and logo.
- styles.css — PCCOE-inspired blue and teal page styling, responsive layout, forms, listing cards, and dialogs.
- app.js — sample data, search and filters, report and claim forms, moderation actions, validation, and local saving.
- assets/pccoe-logo.png — PCCOE logo copied from the college’s official website.

## How it works

The website is a front-end demonstration. Sample listings are created in app.js. Reports, claims, and moderation changes are saved in the browser’s localStorage, so they remain available in that same browser on that same device. There is no server, shared database, email service, or cross-device synchronization.

The moderator code (admin123) is visible in the source and only gates the demo screen. It is not secure authentication. The optional image is resized in the browser and saved with the listing. Use fictional contact details during a classroom demo.

## Page style and logo

The page uses a clean student-project style with PCCOE blue and teal accents. The original logo is shown without alteration. It is sourced from the PCCOE website’s public image directory: [PCCOE official site](https://www.pccoepune.com/images/pccoe-logo-new.png).
