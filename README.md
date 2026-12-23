# Parley

Practise hearing out your inner parts, in the style of Internal Family Systems. One codebase, two builds: a web app for GitHub Pages and an Android app. No accounts, no server, no analytics. The Android app has no internet permission.

Parley is a practice and reflection tool, not treatment, and hasn't been tested in a study. It isn't affiliated with or endorsed by the IFS Institute.

## Put it on GitHub Pages

1. Create a repository and push this folder to its `main` branch.
2. In the repository: Settings, Pages, Source "Deploy from a branch", branch `main`, folder `/docs`, Save.
3. After a minute it's live at `https://<you>.github.io/<repo>/`. It works offline after the first visit and can be added to a home screen.

The page is public. What people write in it stays in their own browser.

## Change it

    npm install
    npm run build            # writes docs/ and android/assets/
    python3 tools/test.py    # walks every practice in Chromium (needs playwright)
    android/build.sh         # writes Parley.apk; see the top of the file for packages

- `src/content.js`: every card, article and helpline
- `src/flows.js`: each practice as a list of steps, with its branches and thresholds
- `RESEARCH.md`: what the design rests on

Raise `versionCode` in `android/AndroidManifest.xml` for each release, and sign with the same key each time (`PARLEY_KEY=/path/to/parley.jks`). Never commit the key.
