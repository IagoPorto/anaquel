# Security

Anaquel reads untrusted files (epubs and other ebook formats) and runs on home servers, so security reports are welcome.

## Reporting a problem

Please report it privately, not in a public issue: on GitHub, open the **Security** tab of this repository and choose **Report a vulnerability**. Say what an attacker could do, and how to reproduce it if you can.

You will get an answer within a week. Fixes go out in a new release, with the problem described in the changelog once it is fixed.

## Supported versions

Only the latest release gets security fixes. To update, run `git pull` and `./install.sh` again.

## What Anaquel expects

- It is made for a home network or a VPN. On the internet, set `ANAQUEL_PASSWORD` and use an HTTPS reverse proxy.
- Anyone who can use the library can read, download and add books, and take them off the shelf (they move to the library's `.trash` folder, not away). The password is the only access control.
- calibre, which Anaquel runs for conversions, has its own security history; keep the Docker image up to date.
