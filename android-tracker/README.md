# KHOEM-AI Share (Android)

Native app for the phone-number / link location request. The visitor says yes once; after that sharing
continues by itself after a restart, a dead battery or lost internet, until the visitor presses Stop.

- Same server calls as the web consent page: `GET /rq/<token>` and `POST /rq/<token>/consent`. No server change.
- Always shows a notification with a Stop button. Stop tells the owner (fault 6) and forgets the link.
- No third-party libraries, no analytics; the only network address is the one in the link the visitor received.
- Built by GitHub Actions (`.github/workflows/share-apk.yml`) into the release `share-apk-latest` as `khoem-share.apk`.
- Link address: the app uses the address inside the link, so if the tunnel address changes, the owner sends a new link.
