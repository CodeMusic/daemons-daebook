# The first build, to TestFlight (DAEMONS plan stage 4.4)

Run on the Mac with Xcode, signed in to the Apple developer account the companion's builds use.

    cd ~/Projects/daemons-daebook/app
    npm ci
    EXPO_PUBLIC_DAEBOOK_SITE=https://<the site's public address> npx expo prebuild --platform ios --clean
    open ios/DAEBOOK.xcworkspace

In Xcode: pick the team, Product > Archive, then Distribute App > App Store Connect > Upload. The first upload makes
the app record if App Store Connect has none: bundle id `com.codemusic.daebook`, name DAEBOOK (DRAFT). In App Store
Connect, add the build to an internal TestFlight group of one: the user.

Bump `ios.buildNumber` in `app/app.json` for each upload after the first.

The site must be reachable from the phone over https, and must be running daemons-eudaimonia with DAEBOOK's door
(`/api/daebook`, eudaimonia PR 46) and the hub with THE MASK (companion PR 65).
