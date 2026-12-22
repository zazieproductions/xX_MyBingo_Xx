# Security Policy

Thanks for helping keep **xX_EmoBingo_2007_Xx** (and its users' very precious
glitter-covered data) safe.

## Reporting a vulnerability

Please report security issues **privately**, not in public issues:

1. Go to **GitHub → Security tab → Report a vulnerability**
   (https://github.com/zazieproductions/xX_MyBingo_Xx/security/advisories/new)
   and fill in the private advisory form.
2. If private reporting is unavailable, open a minimal public issue titled
   `[SECURITY]` saying only that you're requesting a private channel, and a
   maintainer will reach out.

Please include:

- What the issue is and where it lives (file/feature)
- Steps to reproduce, or a proof of concept
- Impact (what an attacker could do, who it affects)
- Any known fixes or mitigations

We aim to acknowledge reports within a few days and to publish a fix or an
explanation for accepted reports before any public disclosure.

## Scope

**In scope:** anything in this repository — XSS / injection, unsafe handling of
`localStorage` data, unexpected external network requests, unsafe changes to
vendored dependencies, unsafe defaults, or a way for one visitor's data to affect
another.

**Out of scope:** GitHub Pages infrastructure, browser extensions with host
permissions, vulnerabilities requiring physical/shared-device access beyond what
site-data clearing already handles, and social engineering of the fictional
characters (they are extremely gullible but they do not exist).

## Project security posture

The short version — the app has **no backend, no accounts, no cookies, no
analytics, and zero runtime network requests** (enforced by the test suite).
All state lives in versioned `localStorage` keys and one IndexedDB database on the user's device.
The full model, data inventory, and content-safety rules live in
[docs/SECURITY.md](docs/SECURITY.md).

## Supported versions

Security fixes are applied to the latest `main` branch (the site deploys straight
from it). There are no versioned releases to patch; if you're running a fork,
port the fix from `main`.
