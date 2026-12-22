import {
  LinearFilter, LinearMipmapLinearFilter, Mesh, NoColorSpace, OrthographicCamera, PlaneGeometry, Scene as ThreeScene,
  ShaderMaterial, Texture, Vector2, Vector3, Vector4, WebGLRenderer,
} from 'three'
import gsap from 'gsap'
import { scenes, type SceneId, type Shot } from '@/content/scenes'
import { photos, photoSize, type PhotoId } from '@/content/photos'
import { bestSource, mapSource } from '@/lib/assets'
import { fragment, vertex } from './shader'

const MEDIUM = { none: 0, water: 1, smoke: 2 } as const
type Loaded = { photo: Texture; map: Texture }

/** Draws the site's one persistent picture. Knows nothing about React. */
export class StageRenderer {
  private gl: WebGLRenderer
  private world = new ThreeScene()
  private camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1)
  private material: ShaderMaterial
  private textures = new Map<PhotoId, Promise<Loaded>>()
  private shown: SceneId | null = null
  private pending: { id: SceneId; dir: 1 | -1 } | null = null
  private swap: gsap.core.Tween | null = null
  private move: gsap.core.Tween | null = null
  private pointerTo = new Vector2()
  private drop = 0
  private size = { w: 1, h: 1, dpr: 1 }
  private active = true
  private frame = 0
  private stir = 0
  private last = 0
  private disposed = false
  private drew = false
  private pace = .016
  private late = 0
  private quality = 1

  /** onSlow is called when the device cannot keep up even with fewer pixels. Leave it out to never give up. */
  constructor(private canvas: HTMLCanvasElement, private tall: () => boolean, private onSlow?: () => void) {
    this.gl = new WebGLRenderer({ canvas, antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance' })
    this.gl.setClearColor(0x0a0b0a, 1)
    this.gl.autoClear = false
    const far = () => new Vector3(0, 0, 99)
    this.material = new ShaderMaterial({
      vertexShader: vertex, fragmentShader: fragment, depthTest: false, depthWrite: false,
      uniforms: {
        tA: { value: null }, tB: { value: null }, mA: { value: null }, mB: { value: null },
        cA: { value: new Vector4(.5, .5, 1, 0) }, cB: { value: new Vector4(.5, .5, 1, 0) },
        iA: { value: new Vector2(1, 0) }, iB: { value: new Vector2(1, 0) },
        uRes: { value: new Vector2(1, 1) }, uPointer: { value: new Vector2() },
        uDrops: { value: [far(), far(), far(), far(), far(), far()] },
        uTime: { value: 0 }, uProgress: { value: 0 }, uDir: { value: 1 },
      },
    })
    const quad = new Mesh(new PlaneGeometry(2, 2), this.material)
    quad.frustumCulled = false
    this.world.add(quad)
  }

  private get u() { return this.material.uniforms }
  private shot(id: SceneId): Shot { return this.tall() ? scenes[id].tall : scenes[id].wide }

  /** First picture. Resolves once it is on screen. */
  async start(id: SceneId) {
    const { photo, map } = await this.load(scenes[id].photo)
    if (this.disposed) return
    this.assign('A', id, photo, map)
    this.shown = id
    this.render()
    gsap.ticker.add(this.tick)
  }

  /** Move to a scene: same photograph means a camera move, another one a waterline. */
  async show(id: SceneId, opts: { dir?: 1 | -1; cut?: boolean } = {}) {
    const dir = opts.dir ?? 1
    if (this.shown === null) { this.pending = { id, dir }; return }
    if (opts.cut) {
      this.pending = null; this.swap?.kill(); this.swap = null; this.move?.kill()
      const wanted = (this.shown = id)
      const { photo, map } = await this.load(scenes[id].photo)
      if (this.disposed || this.shown !== wanted) return
      this.u.uProgress.value = 0
      this.assign('A', id, photo, map); this.render()
      return
    }
    if (this.swap) {
      const target = this.pending?.id ?? this.shown
      if (target === id) return
      this.pending = { id, dir }; this.swap.timeScale(2.6)
      return
    }
    if (this.shown === id) return
    const from = scenes[this.shown].photo, to = scenes[id].photo
    this.shown = id
    if (from === to) { this.pan('A', id); return }

    // A stand-in tween marks the stage busy while the texture arrives
    this.swap = gsap.to({}, { duration: 60 })
    const { photo, map } = await this.load(to)
    this.swap?.kill()
    if (this.disposed || this.shown !== id) { this.swap = null; return }
    this.assign('B', id, photo, map)
    const c = this.u.cB.value as Vector4
    const rest = c.z
    c.z = rest * 1.09
    gsap.to(c, { z: rest, duration: 2.1, ease: 'power3.out' })
    this.u.uDir.value = dir
    this.swap = gsap.fromTo(this.u.uProgress, { value: 0 }, {
      value: 1, duration: 1.45, ease: 'power2.inOut',
      onComplete: () => {
        this.swap = null
        this.u.tA.value = photo; this.u.mA.value = map
        gsap.killTweensOf(this.u.cA.value)
        ;(this.u.iA.value as Vector2).copy(this.u.iB.value)
        ;(this.u.cA.value as Vector4).copy(c)
        gsap.killTweensOf(c)
        gsap.to(this.u.cA.value, { z: rest, duration: .9, ease: 'power2.out' })
        this.u.uProgress.value = 0
        const next = this.pending; this.pending = null
        if (next && next.id !== id) void this.show(next.id, { dir: next.dir })
      },
    })
  }

  private pan(side: 'A' | 'B', id: SceneId, duration = 1.7) {
    const s = this.shot(id)
    this.move?.kill()
    this.move = gsap.to(this.u[`c${side}`].value, { x: s.x, y: s.y, z: s.zoom, w: s.lift, duration, ease: 'power3.inOut' })
  }

  private assign(side: 'A' | 'B', id: SceneId, photo: Texture, map: Texture) {
    const p = scenes[id].photo, s = this.shot(id), size = photoSize(p)
    gsap.killTweensOf(this.u[`c${side}`].value)
    this.u[`t${side}`].value = photo
    this.u[`m${side}`].value = map
    ;(this.u[`c${side}`].value as Vector4).set(s.x, s.y, s.zoom, s.lift)
    ;(this.u[`i${side}`].value as Vector2).set(size.w / size.h, MEDIUM[photos[p].fluid ?? "none"])
  }

  private load(id: PhotoId): Promise<Loaded> {
    let hit = this.textures.get(id)
    if (!hit) {
      const px = Math.max(this.size.w, this.size.h) * this.size.dpr
      hit = Promise.all([this.texture(bestSource(id, px), true), this.texture(mapSource(id), false)]).then(([photo, map]) => ({ photo, map }))
      hit.catch(() => this.textures.delete(id))
      this.textures.set(id, hit)
    }
    return hit
  }
  private async texture(src: string, mips: boolean) {
    const img = new Image(); img.decoding = 'async'; img.src = src
    await img.decode()
    const t = new Texture(img)
    t.flipY = false; t.colorSpace = NoColorSpace
    t.generateMipmaps = mips; t.minFilter = mips ? LinearMipmapLinearFilter : LinearFilter; t.magFilter = LinearFilter
    t.needsUpdate = true
    this.gl.initTexture(t)
    return t
  }
  preload(ids: PhotoId[]) { return ids.reduce<Promise<unknown>>((q, id) => q.then(() => this.disposed ? null : this.load(id).catch(() => null)), Promise.resolve()) }

  setSize(w: number, h: number, dpr: number) {
    if (w < 2 || h < 2) return
    if (w === this.size.w && h === this.size.h && dpr === this.size.dpr) return
    const flip = this.shown !== null && (w > h) !== (this.size.w > this.size.h)
    this.size = { w, h, dpr }
    this.gl.setPixelRatio(dpr * this.quality); this.gl.setSize(w, h, false)
    this.u.uRes.value.set(w, h)
    if (flip && !this.swap) { const s = this.shot(this.shown!); this.move?.kill(); this.u.cA.value.set(s.x, s.y, s.zoom, s.lift) }
    if (this.shown !== null) this.render()          // same frame as the layout, so no flicker
  }

  /** Pointer in panel space, 0..1 */
  point(x: number, y: number, ripple: boolean) {
    this.pointerTo.set((x - .5) * 2, (y - .5) * 2)
    this.stir = 90
    if (ripple) {
      this.u.uDrops.value[this.drop].set(x, y, 0)
      this.drop = (this.drop + 1) % 6
    }
  }
  setActive(on: boolean) { this.active = on }

  /** Keeps slow devices comfortable: fewer pixels first, then no canvas at all. */
  private govern(gap: number) {
    // One long pause is the page loading, a row of them is a slow device
    this.pace += (Math.min(gap, .25) - this.pace) * .08
    if (this.pace < .045) { this.late = Math.max(0, this.late - 1); return }
    this.late += gap > .12 ? 4 : 1
    if (this.late < 40) return
    this.late = 0; this.pace = .016
    if (this.quality < .5) { this.onSlow?.(); return }
    this.quality *= .68
    this.gl.setPixelRatio(this.size.dpr * this.quality)
  }

  private tick = (time: number) => {
    const gap = time - this.last, dt = Math.min(gap, .05); this.last = time
    if (!this.active || document.hidden) { this.drew = false; return }
    if (this.drew && this.onSlow) this.govern(gap)
    this.drew = false
    if (this.disposed) return
    const busy = this.swap || this.move?.isActive() || this.stir > 0
    const alive = photos[scenes[this.shown!].photo].fluid !== undefined
    // Ambient motion runs at half rate; anything the visitor drives runs at full rate
    if (!busy && (this.frame++ % (alive ? 2 : 3))) return
    if (this.stir > 0) this.stir--
    this.u.uTime.value = time % 1000
    const p = this.u.uPointer.value as Vector2
    p.lerp(this.pointerTo, 1 - Math.pow(.0018, busy ? dt : dt * 2))
    for (const d of this.u.uDrops.value as Vector3[]) if (d.z < 9) d.z += busy ? dt : dt * 2
    this.render()
  }
  private render() { this.gl.render(this.world, this.camera); this.drew = true }

  dispose() {
    this.disposed = true
    gsap.ticker.remove(this.tick); this.swap?.kill(); this.move?.kill()
    this.textures.forEach((t) => t.then(({ photo, map }) => { photo.dispose(); map.dispose() }, () => {}))
    this.material.dispose(); this.gl.dispose()
  }
}
