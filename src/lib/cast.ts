// Envoyer une leçon animée sur la TV (Google Cast), le téléphone servant de télécommande.
// La page réceptrice est public/cast/receiver.html (même site : elle affiche la leçon dans un cadre).
// APP_ID : l'identifiant de l'appli réceptrice donné par la console Google Cast (compte développeur, 5 $ une fois).
// Tant qu'il est vide, rien n'apparaît dans l'appli.
export const APP_ID = ''
const NS = 'urn:x-cast:com.woordjes.lecon'

type Cast = any
declare global {
  interface Window {
    cast?: Cast
    chrome?: Cast
    __onGCastApiAvailable?: (disponible: boolean) => void
  }
}

let pret: Promise<boolean> | null = null

/** Charge le SDK Cast une seule fois. Renvoie false si l'appli n'a pas d'identifiant ou si Cast n'est pas disponible. */
export function castPret(): Promise<boolean> {
  if (!APP_ID) return Promise.resolve(false)
  pret ??= new Promise(resoudre => {
    window.__onGCastApiAvailable = disponible => {
      if (!disponible || !window.cast?.framework) return resoudre(false)
      window.cast.framework.CastContext.getInstance().setOptions({
        receiverApplicationId: APP_ID,
        autoJoinPolicy: window.chrome.cast.AutoJoinPolicy.ORIGIN_SCOPED,
      })
      resoudre(true)
    }
    const s = document.createElement('script')
    s.src = 'https://www.gstatic.com/cast/sdk/libs/caf_sender/v1/cast_sender.js?loadCastFramework=1'
    s.onerror = () => resoudre(false)
    document.head.appendChild(s)
  })
  return pret
}

function session(): Cast | null {
  return window.cast?.framework.CastContext.getInstance().getCurrentSession() ?? null
}

/** Lance la leçon sur la TV (ouvre le choix de l'appareil). url : adresse de la leçon, comme dans le lien de l'accueil. */
export async function caster(url: string): Promise<void> {
  const ctx = window.cast.framework.CastContext.getInstance()
  if (!session()) await ctx.requestSession()
  session()?.sendMessage(NS, { type: 'load', url: new URL(url, location.href).href })
}

/** Une touche de la télécommande (Space, ArrowLeft, ArrowRight, <, >, c…) envoyée à la leçon sur la TV. */
export function touche(key: string, code = '', shift = false): void {
  session()?.sendMessage(NS, { type: 'key', key, code, shift })
}

export function arreter(): void {
  window.cast?.framework.CastContext.getInstance().endCurrentSession(true)
}

/** Écoute le début et la fin de la session (pour afficher ou cacher la télécommande). */
export function surSession(f: (active: boolean) => void): () => void {
  const ctx = window.cast?.framework.CastContext.getInstance()
  if (!ctx) return () => {}
  const h = () => f(!!session())
  ctx.addEventListener(window.cast.framework.CastContextEventType.SESSION_STATE_CHANGED, h)
  h()
  return () => ctx.removeEventListener(window.cast.framework.CastContextEventType.SESSION_STATE_CHANGED, h)
}
