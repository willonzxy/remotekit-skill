---
name: remotekit
description: Integrate RemoteKit into any web host (games, business presentations, live voting screens) so users scan a QR code and receive a custom HTML+CSS mobile controller pushed live over the connection.
---

# RemoteKit Integration Skill

Use this skill when connecting any web screen (**Host** — multiplayer web games, PDF/PPTX presentation containers, or 50-player live voting screens) to mobile H5 controllers via RemoteKit. Developers only touch their web host — no separate phone app or controller server is required.

## Core Workflow

0. **Authenticate & provision AppIDs via `@remotekit/mcp` (when configured)**:
   - Call `remotekit_list_apps` or `remotekit_get_quota`. If not signed in, call `remotekit_login` to open the browser OAuth2 PKCE SSO flow and save credentials locally.
   - Call `remotekit_create_app` with the game's name and production `origins` to get `rk_dev_*` (for `localhost` debugging) and `rk_live_*` (for production):
     ```ts
     const appId = import.meta.env.DEV ? 'rk_dev_xxx' : 'rk_live_xxx'
     ```
1. **Install & create a room on the Host**:
   - Use `RemoteKit.create({ appId, serverUrl, maxPlayers, approval, singleUse })` from `@remotekit/web-sdk` and call `mountQRCode(container)` so phones can scan and join.
   - Scenario presets: Games (`maxPlayers: 4`), Business Presentation (`maxPlayers: 1, approval: true, singleUse: true`), Live Voting Big-Screen (`maxPlayers: 50`). For third-party web decks without source access, inject the CDN IIFE bundle (`cdn.global.js`) via a Tampermonkey Userscript.
2. **Design a custom game-styled `ControllerTemplate` (v2.0)**:
   - Match the game's visual identity using plain HTML + scoped CSS (`{ version: '2.0', orientation: 'landscape' | 'portrait' | 'any', html, css }`).
   - Use RemoteKit's four built-in interactive tags (zero custom JS required — touch physics, 30 Hz throttling, and WebRTC joystick acceleration are automatic):
     - `<rk-joystick action="move">` (returns `{ x, y }` in `[-1, 1]`)
     - `<rk-button action="fire">开火</rk-button>` (returns `true` / `false`)
     - `<rk-dpad action="steer">` (returns `'up' | 'down' | 'left' | 'right' | null`)
     - `<rk-touchpad action="aim">` (returns relative `{ x, y }` deltas)
   - Bind dynamic game state (HP bars, cooldowns, ammo, inventory icons) without re-pushing the template:
     - `data-rk-text="path"` for text
     - `data-rk-disabled="path"` for disabling controls
     - `data-rk-class="path"` or `data-rk-class-cooling="path"` for toggling CSS classes
     - `data-rk-var-hp="hp"` to drive CSS custom properties like `width: calc(var(--rk-hp, 100) * 1%)`
     - `data-rk-src="slot0.icon"` on `<img>` to dynamically swap inventory/avatar images
   - If `@remotekit/mcp` is available, call `remotekit_validate_template` to verify the template passes the whitelist sanitizer before wiring it into the game.
3. **Security rules (enforced by both Relay and phone client)**:
   - Never include `<script>`, `<iframe>`, `<style>` inside `html`, `on*` event attributes, CSS `@import`, or unauthorized public URLs.
   - Public external images must be listed in `resourceOrigins` (`https://` or `http://`); private LAN IPs (`10.x`, `172.16-31.x`, `192.168.x`) are allowed automatically for local testing.
   - Keep each `ControllerTemplate` under 64 KB total (max 200 nodes, depth 16).
4. **Register listeners before pushing templates**:
   - Subscribe to `input`, `input:reset`, `player:join`, `player:leave`, and `controller:ready` before calling `setController({ target: 'all', schema: template, initialState })`.
   - Always clear held player input on `phase === 'end' || phase === 'cancel'`, `input:reset`, or `player:leave`.
   - Use `setState({ target: playerId, state })` for per-player private HUD updates (HP, cooldowns, inventory), and `target: 'all'` for shared transitions.
5. **Verify**:
   - Reference `docs/CONTROLLER_SCHEMA.md` and `kits/gaming/host.ts` for working examples.
   - Verify pairing, template push, live `state.patch`, input handling, and reconnect recovery; clearly label results as browser simulation or physical-device validation.
