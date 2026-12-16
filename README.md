**English** | [中文](README.zh.md)

# Ops Workbench · dsh-ops-workbench

A server inspection panel for [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness): SSH inspection, systemd, Kubernetes, Docker, a remote file manager, QPS, error logs, and a DSH Agent conversation bound to the selected server — all inside one sidebar panel.

**Inspection is read-only by default** — nothing is started, stopped, restarted or deleted. Only a connection that explicitly enables Agent command execution gets the `exec` action: allowlisted command prefixes run directly, every other command waits for your approval. The file manager reads and writes over SFTP with the same rights as your SSH user, and only touches the server when you act in that tab.

![Overview](docs/screenshots/overview.png)

## What it does

| Module | Contents |
|---|---|
| Connections | Add, edit and remove servers; name, host, port, user, password or private key, note; "Test connection" reports hostname, OS, login user and handshake time before saving |
| Overview | CPU usage split into user/system/iowait, memory and swap, disk mounts, network throughput, load, uptime, top CPU processes; a CPU trend chart with per-sample timestamps on hover |
| Kubernetes | Reads kubeconfig automatically; nodes (state, roles, version, internal IP, pod count, CPU/memory usage) and namespaces (pod state counts); click a namespace for its pod list with detail and logs |
| Docker | Engine version, host OS, storage driver; running/paused/stopped container counts and image count; container list with image, state, CPU, memory, network I/O, ports and PIDs, searchable, with inline container logs; disk usage on demand |
| Files | Upper part of the third column: browse remote directories with a breadcrumb and name filter; opening a file narrows the folder pane to the left and shows a tabbed editor or image preview on the right, several files at a time. Text files edit and save (with stale-file detection), plus download, upload (multiple files and drag-and-drop), create folders, rename, delete (folders need recursive confirmation). Transport is plain SFTP, so nothing has to be installed on the host |
| File context | Right-click a file row or a selection in the editor to add the file or those lines to the agent context; the reference goes out as `ssh://user@host/path#L12-L24` at the end of the message |
| Terminal | Lower half of the third column: an interactive shell on that server, up to six at once in tabs, with Ctrl+C, Tab, arrow keys, paste and window-size sync; drag the divider to trade space with the file list |
| Services | All systemd units with running/failed/inactive totals; search by name or description; detail view with main process, memory, tasks, start time, unit file and recent logs |
| QPS | Detects an Nginx access log or Kubernetes API server metrics, or uses a per-connection read-only command that prints a counter; samples every 5 seconds while the tab is open and draws a line chart |
| Error logs | System error-priority journal, one systemd service, or the Nginx error log; line count, keyword filter and auto refresh |
| Agent chat | A real DSH Agent in the panel's left column: current profile's model, skills, tools and permission system; the session is bound to the server, so switching servers switches sessions |

## Screens

The panel is four columns, left to right: **agent chat · server list · files and terminal · data panels**. The third column splits vertically — file browser on top, SSH terminal below — and every boundary is draggable; widths and the terminal height are remembered. The data panels collapse to a slim vertical strip with the `›` button in their header, and the strip's button brings them back; the server list collapses the same way.

> The images below are rendered from the plugin's actual structure, spacing and colour tokens (`docs/screenshots/make_shots.py`). Data comes from a real host; they are illustrations, not runtime screenshots.

### Overview

One glance answers two questions: who is burning CPU, and which disk is filling up.

![Overview](docs/screenshots/overview.png)

- Four metric cards (CPU, memory, disk, network) with the current value, a bar and a short breakdown
- CPU trend keeps the last 180 samples; the header shows when they were collected
- Processes are sorted by CPU, mounts by usage; mounts above 75% turn amber
- Kernel, load and uptime sit on the same screen as the process table

### Kubernetes

kubeconfig is read from the host, and the cluster is folded into two tables.

![Kubernetes](docs/screenshots/kubernetes.png)

- Node rows show state, roles, version, internal IP, pod count and CPU/memory bars from metrics-server
- Namespace rows count pods, running, pending and failed; click through to the pod list
- Without metrics-server the usage columns show `—` and everything else still works

### Docker

Engine info, four counters, and a searchable container table.

![Docker](docs/screenshots/docker.png)

- Container rows carry image, state, CPU, memory, network I/O and port mappings; clicking a row or "View logs" fetches `docker logs --tail`
- Inventory and usage are two requests: the list arrives in ~1.6s, CPU/memory follow (measured with 92 containers)
- `docker system df` runs only when you press "Check disk usage", so refreshes stay fast
- Stopped containers have no stats, so their CPU/memory cells show `—`

### Files and terminal

The third column stays on screen next to the data panels; the file browser and the terminal share it vertically with a draggable divider.

![Files and terminal](docs/screenshots/files.png)

Opening a file no longer pops a dialog: the folder pane narrows to the left and the right side becomes a tabbed editor, and closing the last tab gives the folder pane its width back.

![Editor](docs/screenshots/files-edit.png)

- Tabs inside the panel: several files open at once, each tab showing its name, an unsaved dot and a close button; switching is a click, closing a dirty file asks first
- Text edits happen in the tab with a line-number gutter that scrolls in sync, and save with `Ctrl/⌘+S`; if the file changed on the server meanwhile you choose overwrite or reload instead of silently clobbering it
- Images (png/jpg/gif/webp/bmp/ico/avif/svg) preview inline on a checkerboard background
- The divider between the folder pane and the editor is draggable, and the width is remembered
- Uploads accept multiple files and drag-and-drop; same-name files ask before overwriting. Downloads go through your browser's normal download path
- New folder, rename and delete (folders require the recursive checkbox) all confirm first
- The terminal is a real SSH shell running as your account: `Ctrl+C`, `Tab`, arrow keys and paste work, and the remote window size follows the splitter
- 32 MB per upload or download, 2 MB for the inline viewer; binary files are download-only
- Terminal output goes through a small screen model that applies erase and cursor-movement sequences, so Backspace really deletes and a block caret shows where input goes; full-screen programs (`vim`, `top`) are still not a good fit

### Services and logs

A systemd overview plus a log view filtered by line count, source and keyword.

![Services](docs/screenshots/services.png)

- Units are grouped as running / stopped / not started / failed, with failed units counted separately
- Service detail includes main process, memory, tasks, start time and unit file path
- Logs cover the system journal, a single service, and the Nginx error log

### Agent chat

The left column is a real DSH Agent, not a chat widget: it shares the model, skills, tools and permissions of a normal session, with its working directory pinned to the plugin's own workspace.

![Agent chat](docs/screenshots/agent.png)

- Sessions are bound to servers: switching servers switches sessions, so contexts never mix
- The agent can call the `server_console` tool itself instead of asking you to paste command output
- When it needs a decision, a question card appears above the composer
- Conversations show up in the DSH sidebar, grouped under this plugin's workspace

## Install

### From a source directory (development)

```sh
git clone https://github.com/lewisyoung0914/dsh-ops-workbench.git
cd dsh-ops-workbench
npm ci
```

Then in DSH: **Plugins → Add plugin → select that directory**. A "Servers" icon appears in the sidebar.

> The plugin is installed as a link and resolves dependencies from the source directory at runtime, so run `npm ci` first to install `ssh2`.

### From the plugin marketplace

Search for `ops-workbench` under **Plugins → Plugin marketplace → Discover**, or install the package `dsh-ops-workbench`.

## Usage

1. Open "Servers" in the sidebar and press "Add server"; fill in host, port, user and a password or private key.
2. Optionally press "Test connection" before saving.
3. Pick a server on the left, then use the Overview / Kubernetes / Docker / Services / QPS / Error logs tabs; the third column always shows files and the terminal.
4. The Agent column prepares a session for that server automatically — just type.
5. The splitters between the agent column, the server list and the detail area are draggable and persist to localStorage; the server list can be collapsed.

## Agent tool

The host registers one tool, `server_console`, which the agent can call directly. Every action is read-only except `exec`, which is off by default per connection:

| action | Description | Key parameters |
|---|---|---|
| `list` | List saved servers | — |
| `overview` | Host health snapshot (CPU, memory, disk, network, load, processes) | `server` |
| `services` | systemd unit state summary | `server` |
| `service` | One unit with recent logs | `server`, `unit` |
| `qps` | Sample the request rate | `server` |
| `kubernetes` | Nodes, namespaces and pods | `server` |
| `kubernetes-pod-logs` | Recent logs of one pod | `server`, `namespace`, `pod`, `lines` |
| `docker` | Container inventory and resource usage | `server` |
| `docker-logs` | Recent logs of one container | `server`, `container`, `lines` |
| `files` | List a remote directory | `server`, `path` |
| `file-read` | Read a remote text file | `server`, `path` |
| `logs` | System / service / Nginx error logs | `server`, `source`, `unit`, `lines` |
| `exec` | Run one non-interactive command (only on connections that enabled it; allowlisted prefixes run directly, otherwise the user approves each command) | `server`, `command`, `timeoutMs` |

## HTTP routes

The host registers them through DSH's `connection.fetch` under `/api/server-console`; all are read-only:

| Method | Path | Description |
|---|---|---|
| GET | `/state` | Connection list and the plugin workspace path |
| POST | `/save` | Create or update a connection (requires the `x-dsh-server-console: 1` header) |
| POST | `/delete` | Remove a connection |
| POST | `/test` | Test SSH credentials |
| GET | `/overview` `/services` `/service` `/qps` | Host and service inspection |
| GET | `/kubernetes` `/kube-pod-logs` | Kubernetes reads |
| GET | `/docker` `/docker-usage` `/docker-disk` `/docker-logs` | Docker reads |
| GET | `/files` `/file` `/file-download` | Directory listing, file read, download |
| POST | `/file-save` `/file-upload` `/file-mkdir` `/file-rename` `/file-delete` | Write, upload, create, rename, delete |
| POST | `/terminal-open` `/terminal-input` `/terminal-resize` `/terminal-close` | Open, write, resize and close a terminal session |
| GET | `/terminal-output` | Poll incremental terminal output |
| GET | `/logs` | Log reads |

## Data and security

- Passwords, private keys and passphrases are encrypted with AES-256-GCM in `$DSH_HOME/storages/server-console/secrets.json`; the key is `secret.key` in the same directory.
- Connection metadata lives in `connections.json` in the same directory, without plaintext secrets.
- The key sits next to the data, so security rests on the operating system's file permissions — keep the DSH home directory readable only by your account.
- The inspection tabs only run a fixed set of read-only commands: `/proc`, `df`, `ps`, `systemctl show/list-units`, `journalctl`, `tail`, `wc`, `kubectl get`/`logs`, `docker info/version/ps/stats/system df/logs`. The only mutating command they run is a QPS command you configure yourself. The Agent's `exec` action is separate and off unless you enable it on that connection.
- The file tab reads and writes over SFTP as your SSH user, so it can do exactly what that account can do by hand: no sudo escalation, no extra `chown`/`chmod` powers, and the server rejects anything the account may not touch.
- File writes require the request marker and a DSH-authorized connection. On the agent side `files` (list) and `file-read` stay read-only; only `exec`, on connections where you enabled it and subject to the allowlist and approval gate, can change anything.
- The terminal is a full interactive shell with exactly your SSH account's rights — no sudo escalation. Its routes require the request marker and a DSH-authorized connection, and no terminal action is exposed to the agent.
- Right-click a file row to add the whole file, or right-click inside the editor to add the current line or the selected range. Pending references show above the agent input, can be removed with `×`, and are appended to the next message as `ssh://user@host/path#L12-L24` so the agent can read them back with the `server_console` tool. The same menu keeps copy / paste and “copy reference”.
- Terminal sessions live in the host process and are reclaimed after 30 minutes idle; when more than six exist the least recently used one is dropped.
- The terminal panel opens several shells at once: `+` starts a new one, the tab strip switches and closes them (six at most), and each tab is an independent session.
- Kubernetes and Docker are view-only: no delete, restart, scale or exec.
- Host routes accept only same-origin calls that carry the request marker and pass DSH's connection authorization; cross-site requests cannot set that header.
- Agent conversations are real DSH sessions running in the plugin's own workspace (`$DSH_HOME/storages/server-console/workspace`), grouped together in the DSH sidebar.

## Layout

```
index.js            Host entry: service, HTTP bridge, agent tool
lib/
  service.js        ServerConsole: connection resolution, credentials, collectors
  store.js          Connection and secret storage (AES-256-GCM)
  ssh.js            ssh2 connection pool, command execution, error mapping
  collect.js        Host / systemd / Kubernetes / Docker / QPS / log collection
  files.js          SFTP file operations: list, read/write, create, rename, delete, transfer
  terminal.js       Interactive terminal sessions: PTY open, incremental output, input, resize
  routes.js         /api/server-console/* routes
  tool.js           server_console tool definition
client.js           Client panel (React, single-file bundle with styles and i18n)
locale/             Marketplace title and description, zh and en
docs/DETAIL.md      Detailed design and usage notes
docs/screenshots/   README illustrations and their generator
icon.svg            Plugin icon
cordis.patch.yml    Cordis patch used by local installs
```

## Development

```sh
npm ci
node --check client.js
python docs/screenshots/make_shots.py   # regenerate the README images
```

- Host changes (`lib/`, `index.js`): disable and re-enable the plugin in DSH.
- Client changes (`client.js`): refresh the page to load the new bundle; with `pnpm run dev:web` running, client plugins hot-reload.
- The version lives in `package.json`; the package name is `dsh-ops-workbench`.

## Known limitations

- SSH password or private key only; no jump host, SSH agent or interactive 2FA.
- Host fingerprints are not verified (no known_hosts check) — make sure the address is genuine before the first connection.
- The Kubernetes tab needs `kubectl` and a readable kubeconfig on the host; without metrics-server, node usage shows `—`.
- The Docker tab needs `docker` on the host and a user that can open `/var/run/docker.sock`; `docker stats` only covers running containers.
- QPS assumes a monotonically increasing counter; log rotation or a counter reset shows 0 for that sample.
- Host metrics are sampled: CPU and network come from two `/proc` reads about 400ms apart.
- The file tab caps uploads and downloads at 32 MB and the inline viewer at 2 MB; images, PDFs and archives are download-only.
- The editor does not merge: it compares mtimes on save and asks you to overwrite or reload when the file moved on.
- File operations need the SSH user to have the matching rights on that path; read-only directories and root-owned files report permission denied.
- Terminal output is drawn by a small screen model: erase sequences (`\e[K`, `\e[P`, `\e[X`) and cursor moves are applied and a block caret marks the input position, while colours are still dropped; full-screen programs (`vim`, `top`, `htop`) render garbled.
- Terminal output is polled roughly every 250ms, so typing feels slightly laggier than a local terminal.

## Changelog

- **1.4.0** — Four-column layout (agent / servers / files and terminal / data panels); interactive SSH terminal with open, input, resize and close routes; the file browser moved from a tab into the third column as a folder pane plus a tabbed editor and image preview, split with the terminal.
- **1.3.0** — File manager tab: directory browsing, text editing with stale-file detection, download, upload (multi-select and drag-and-drop), create folder, rename, delete; `server_console` gains `files` / `file-read`; eight new file routes.
- **1.2.0** — Docker panel (container inventory, progressive usage loading, on-demand disk usage, container logs); `server_console` gains `docker` / `docker-logs`; sessions moved into a dedicated workspace; scrollbar visibility fixed; the agent column renders `ask_user_question` cards.
- **1.1.0** — Kubernetes panel, QPS, error logs, agent chat and permission picker.

## License

MIT
