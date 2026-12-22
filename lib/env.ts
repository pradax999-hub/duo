export const reducedMotion = () => typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
export const isPhone = () => typeof window !== 'undefined' && matchMedia('(max-width: 809px)').matches
export const isDesk = () => typeof window !== 'undefined' && matchMedia('(min-width: 1100px)').matches
export const finePointer = () => typeof window !== 'undefined' && matchMedia('(hover: hover) and (pointer: fine)').matches

/** For testing: ?gl=on ignores the device checks below, ?gl=off shows the plain-image version. */
export const forcedGL = () => new URLSearchParams(location.search).get('gl')

/** WebGL is an enhancement: skip it when the visitor or the device asks for less,
 *  and when there is no graphics chip and the processor would have to draw every frame. */
export function canUseWebGL() {
  const forced = forcedGL()
  if (forced === 'off') return false
  if (reducedMotion()) return false
  const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number }
  if (nav.connection?.saveData || (nav.deviceMemory ?? 8) <= 1) return false
  try {
    const c = document.createElement('canvas')
    const gl = c.getContext('webgl2', { failIfMajorPerformanceCaveat: forced !== 'on' })
    if (!gl) return false
    const info = gl.getExtension('WEBGL_debug_renderer_info')
    const chip = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER))
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    return forced === 'on' || !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(chip)
  } catch { return false }
}
