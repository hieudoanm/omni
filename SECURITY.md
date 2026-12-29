# Security policy

## Supported versions

The `master` branch and the rolling `latest` GitHub Release are supported.
Security fixes are applied to the default branch first.

## Reporting a vulnerability

Do not disclose security vulnerabilities in public GitHub issues.

Please report privately through GitHub's private security advisory workflow for
this repository when available, or contact the maintainer through the channels
listed on <https://github.com/hieudoanm>.

Include reproduction steps, affected versions or commits, platform details, and
any relevant logs with secrets and personal data removed.

## Security posture

open.harness is a collection of local-first mini-apps:

- all processing happens client-side — no data leaves the browser;
- no accounts, analytics or telemetry;
- user input rendered back into the page must always be escaped.

## Sensitive areas

Extra review is required for changes involving:

- clipboard access and file downloads;
- rendering of user input (XSS);
- any addition of network calls to the mini-apps;
- dependency updates.
