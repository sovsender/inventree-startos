# AGENTS.md

This is a StartOS service-package repository — it builds a `.s9pk` for StartOS.

Develop it inside a StartOS packaging workspace created by `start-cli s9pk init-workspace`,
which provides the packaging guide and agent context one level up. If you're reading this in a
bare clone with no workspace, the full guide is at <https://docs.start9.com/packaging>.

- Do not set `INVENTREE_PY_ENV`: the venv is built by `prepareScript`, because `init.sh` would try to upgrade pip over the network.
- Run Python entry points as `/home/inventree/venv/bin/python -m …`; the image's own scripts use the system interpreter and cannot see plugins.
