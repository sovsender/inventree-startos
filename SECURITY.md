# Security Policy

This policy covers the InvenTree StartOS package: the code in this repository, any patches it
carries (including the patch to the `continouous-stock-adjustment` scan plugin), the phone page
at `/m/`, and how it configures and runs InvenTree, PostgreSQL, Redis and Caddy. A vulnerability
in InvenTree or the scan plugin itself belongs with its upstream project; follow upstream's own
security policy.

## Reporting a vulnerability

Report it privately, never in a public issue, pull request or discussion, through GitHub's
private vulnerability reporting: on this repository's **Security** tab, choose **Report a vulnerability**.

Include:

- The package version exactly as StartOS shows it, such as `1.2.3:0`.
- What an attacker gains, and what access they need to start.
- Steps to reproduce, ideally from a fresh install.
- Whether you want credit in the release notes, and the name to use.
