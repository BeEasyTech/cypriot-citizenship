/* Минимальная обёртка над Telegram Mini App SDK (telegram-web-app.js). */

import type { KV } from './cloud-store'

interface BackButton {
  show(): void
  hide(): void
  onClick(cb: () => void): void
  offClick(cb: () => void): void
}

interface HapticFeedback {
  impactOccurred(style: 'light' | 'medium' | 'heavy' | 'rigid' | 'soft'): void
  notificationOccurred(type: 'error' | 'success' | 'warning'): void
  selectionChanged(): void
}

export interface TgWebApp {
  initData: string
  version: string
  platform: string
  colorScheme: 'light' | 'dark'
  themeParams: Record<string, string>
  ready(): void
  expand(): void
  isVersionAtLeast(v: string): boolean
  disableVerticalSwipes?: () => void
  setHeaderColor?: (c: string) => void
  setBackgroundColor?: (c: string) => void
  openLink(url: string): void
  requestWriteAccess?: (cb?: (granted: boolean) => void) => void
  onEvent(ev: string, cb: () => void): void
  BackButton: BackButton
  HapticFeedback: HapticFeedback
  CloudStorage: KV
}

declare global {
  interface Window {
    Telegram?: { WebApp?: TgWebApp }
  }
}

/** Запущены ли мы внутри Telegram (по параметрам запуска в hash). */
export const launchedInTelegram = () =>
  /tgWebApp(Data|Version|Platform)=/.test(window.location.hash) || !!sessionStorage.getItem('__telegram__initParams')

export function loadTelegramSdk(): Promise<void> {
  if (!launchedInTelegram()) return Promise.resolve()
  return new Promise((resolve) => {
    const s = document.createElement('script')
    s.src = 'https://telegram.org/js/telegram-web-app.js'
    s.onload = () => resolve()
    s.onerror = () => resolve()
    document.head.appendChild(s)
    setTimeout(resolve, 4000)
  })
}

export const tg = (): TgWebApp | undefined => {
  const w = window.Telegram?.WebApp
  return w && w.initData !== undefined && w.platform !== 'unknown' ? w : undefined
}

export function initTelegram() {
  const w = tg()
  if (!w) return
  document.documentElement.dataset.tg = '1'
  w.ready()
  w.expand()
  if (w.isVersionAtLeast('7.7')) w.disableVerticalSwipes?.()
  applyTheme()
  w.onEvent('themeChanged', applyTheme)
}

function applyTheme() {
  const w = tg()
  if (!w) return
  const p = w.themeParams
  const root = document.documentElement
  root.dataset.theme = w.colorScheme
  const map: Record<string, string> = {
    bg_color: '--tg-bg',
    secondary_bg_color: '--tg-bg2',
    section_bg_color: '--tg-card',
    text_color: '--tg-text',
    hint_color: '--tg-hint',
    button_color: '--tg-accent',
    button_text_color: '--tg-accent-text',
    link_color: '--tg-link',
    destructive_text_color: '--tg-bad',
  }
  for (const [k, v] of Object.entries(map)) if (p[k]) root.style.setProperty(v, p[k])
  if (p.secondary_bg_color) {
    w.setHeaderColor?.(p.secondary_bg_color)
    w.setBackgroundColor?.(p.secondary_bg_color)
  }
}

export const haptic = {
  tap: () => tg()?.HapticFeedback.impactOccurred('light'),
  ok: () => tg()?.HapticFeedback.notificationOccurred('success'),
  bad: () => tg()?.HapticFeedback.notificationOccurred('error'),
  select: () => tg()?.HapticFeedback.selectionChanged(),
}

/* ------------------------------------------------ CloudStorage (логика записи — в cloud-store.ts) */

/** Хранилище Telegram, если оно есть в этой версии клиента. */
export const cloudStorage = (): KV | undefined => {
  const w = tg()
  return w && w.isVersionAtLeast('6.9') ? w.CloudStorage : undefined
}

export const cloudAvailable = () => !!cloudStorage()
