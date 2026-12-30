# Aneena & Bibin — Royal Invitation

A responsive, standalone static invitation for the betrothal on 9 January 2027 and wedding on 17 January 2027. All fonts, artwork, script, styling and original instrumental audio are bundled locally. No build, API or package installation is required.

## Deploy on GitHub Pages

1. Create a GitHub repository named `aneenabibin-2027-royal-invitation`.
2. Extract the ZIP and commit all its contents (including the hidden .github folder) to the root of the main branch.
3. In the repository's Settings > Pages, select GitHub Actions for the source.
4. Go to Actions > Deploy invitation to GitHub Pages > Run workflow if it has not already run.
5. Use the URL displayed in the successful deployment.

To preview locally, open index.html or serve this folder with a local static web server.

The invitation attempts to play music on opening. If a device or browser blocks autoplay, tap anywhere or use the Play music button. The button also pauses playback.

The wedding church map uses a named Google Maps search; please confirm the exact church pin and both hall locations before sharing. Times are in Indian Standard Time.

## Automatic countdown and anniversary clock

The opening screen switches from betrothal countdown to wedding countdown at 11:00 AM IST on 9 January 2027. At 12:05 PM IST on 17 January 2027 it becomes a calendar-aware elapsed married-life clock (years, months, days, hours, minutes, seconds), plus the next anniversary and upcoming jubilee. Annual greetings and a heart celebration appear every 17 January in IST. Ceremony end times were not supplied; switches use their scheduled start times.

No backend is needed: the countdown derives from the visitor's device clock and fixed Indian Standard Time dates. Update `countdown.js` only if event times change.
