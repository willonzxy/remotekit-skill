import { RemoteKit } from '@remotekit/web-sdk'
import type { ControllerTemplate } from '@remotekit/web-sdk'

export const arcadeTemplate: ControllerTemplate = {
  version: '2.0',
  orientation: 'landscape',
  css: `
    .pad {
      display: grid;
      grid-template-columns: 1fr auto;
      align-items: center;
      gap: 24px;
      padding: 20px 26px;
      border-radius: 24px;
      background: radial-gradient(circle at 20% 0%, #1e3a8a 0%, #090d1f 70%);
      border: 2px solid #38bdf8;
      color: #f8fafc;
      font-family: system-ui, sans-serif;
    }
    .hud { display: grid; gap: 10px; justify-items: center; }
    .hp-bar { width: 120px; height: 10px; border-radius: 999px; background: rgba(148, 163, 184, 0.25); overflow: hidden; }
    .hp-fill { height: 100%; width: calc(var(--rk-hp, 100) * 1%); background: linear-gradient(90deg, #38bdf8, #22d3ee); }
    .fire {
      width: 104px;
      height: 104px;
      border-radius: 999px;
      background: linear-gradient(180deg, #f43f5e 0%, #be123c 100%);
      color: #fff;
      font-size: 18px;
      box-shadow: 0 0 24px rgba(244, 63, 94, 0.45);
    }
  `,
  html: `
    <div class="pad">
      <rk-joystick action="move" aria-label="移动"></rk-joystick>
      <div class="hud">
        <div class="hp-bar" data-rk-var-hp="hp"><div class="hp-fill"></div></div>
        <rk-button class="fire" action="fire">开火</rk-button>
        <span data-rk-text="ammo">∞ 弹药</span>
      </div>
    </div>
  `,
}

export async function mountGameRemote(
  qrContainer: HTMLElement,
  options: { appId: string; serverUrl: string },
) {
  const remote = await RemoteKit.create({
    appId: options.appId,
    serverUrl: options.serverUrl,
    maxPlayers: 4,
  })
  remote.on('input', ({ playerId, action, phase, value }) => {
    console.log('input', playerId, action, phase, value)
  })
  remote.on('input:reset', ({ playerId }) => {
    console.log('reset held input for', playerId)
  })
  await remote.setController({
    target: 'all',
    schema: arcadeTemplate,
    initialState: { hp: 100, ammo: '∞ 弹药' },
  })
  await remote.mountQRCode(qrContainer)
  return remote
}
