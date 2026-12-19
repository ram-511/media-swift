# Campus Lost & Found

**A college lab project by Mehek and Ram**  
Pimpri Chinchwad College of Engineering

Find It is a browser-based lost and found website for a college campus. Students can report missing belongings, post items they have found, search listings, and submit a claim. A moderator reviews new posts and can mark an item as returned or resolved.

## Project contents

- **website/** — responsive HTML, CSS, and JavaScript website with sample listings.
- **presentation/** — five-slide problem statement presentation with PCCOE branding.

## Run the website

Open a terminal in the website folder and run:

    py -m http.server 8000

Then open http://localhost:8000 in a browser. Python is needed only to start the small local web server; there are no package installs or build steps.

The moderator demo code is **admin123**. It is visible in the source and is not secure authentication.

## How the demonstration stores data

The site saves reports and claims in the browser's localStorage. The records stay in that browser on that device. This project does not include a shared database, email delivery, cross-device sync, or a deployed service.

## PCCOE logo

The original PCCOE logo is included in the website assets and presentation. The website file is sourced from the [PCCOE official site](https://www.pccoepune.com/images/pccoe-logo-new.png).

## Project authors

Mehek and Ram

This repository does not include a software license.
