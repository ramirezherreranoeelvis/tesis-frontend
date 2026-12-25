/* Dónde van el mensaje, las flechas y los trazos de la guía, según lo que se ilumina. */
export interface Rect { x: number; y: number; w: number; h: number }
export interface Medida { iluminados: Rect[]; aviso: { w: number; h: number }; ancho: number; alto: number }

export function encerrar(r: Rect[]) {
  return { l: Math.min(...r.map(x => x.x)), r: Math.max(...r.map(x => x.x + x.w)), t: Math.min(...r.map(x => x.y)), b: Math.max(...r.map(x => x.y + x.h)) }
}
/* El mensaje nunca tapa la cuenta: si no cabe, se desplaza por dentro. */
export const altoMaximo = (r: Rect[], alto: number) => { const c = encerrar(r); return Math.max(180, alto - (c.b - c.t) - 110) }
/* Cuánto hay que bajar la página para que entren la cuenta y su mensaje. */
export const cuantoBajar = ({ iluminados, aviso, alto }: Medida) => {
  const c = encerrar(iluminados)
  return Math.max(c.t - Math.max(90, alto * .2), c.b + 40 + aviso.h - alto)
}
export function ubicar({ iluminados: r, aviso, ancho, alto }: Medida, nube: boolean) {
  const c = encerrar(r), extra = nube ? 52 : 26, medio = nube ? r[0].x + r[0].w / 2 : (c.l + c.r) / 2
  const abajo = c.b + extra + aviso.h <= alto - 8, arriba = c.t - 70 - aviso.h >= 8
  const top = abajo ? c.b + extra : arriba ? c.t - 70 - aviso.h + (nube ? 24 : 0) : alto - aviso.h - 8
  return { left: Math.max(12, Math.min(ancho - aviso.w - 12, medio - aviso.w / 2)), top }
}
/* Une un número con los números de los que salió, y con la nube que lo explica. */
export function trazar({ iluminados: r, aviso }: Medida, top: number) {
  const m = 5, o = r[0], ox = o.x + o.w / 2, baja = top > o.y, desde = baja ? o.y + o.h + m : o.y - m, hasta = baja ? top : top + aviso.h
  const lineas = r.slice(1).map(x => {
    const dy = Math.abs(x.y - o.y)
    if (dy > 5 && dy < 60) { const izq = x.x < o.x; return `M${izq ? x.x + x.w + m : x.x - m} ${x.y + x.h / 2}L${izq ? o.x - m : o.x + o.w + m} ${o.y + o.h / 2}` }
    const x1 = x.x + x.w / 2, misma = dy < 30, y1 = misma ? x.y - m : x.y + x.h + m, y2 = o.y - m
    return `M${x1} ${y1}Q${(x1 + ox) / 2} ${misma ? y1 - 38 : (y1 + y2) / 2} ${ox} ${y2}`
  })
  return { lineas, burbujas: [[.2, 4], [.45, 6.5]].map(([k, radio]) => ({ x: ox, y: desde + (hasta - desde) * k, radio })) }
}
