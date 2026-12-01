import './index.css'

const locations = [
  { id: 'plaza-de-armas', label: 'Plaza de Armas de Nuevo Imperial', detail: 'Vista panorámica de la Plaza de Armas de Nuevo Imperial', panorama: 'plaza-de-armas.jpeg', mapPosition: [45, 72] },
  { id: 'area-ti', label: 'Área de TI', detail: 'Vista panorámica del área de Tecnología de la Información', panorama: 'area-ti.jpeg', mapPosition: [64, 59] },
  { id: 'arqueologia', label: 'Sitio arqueológico', detail: 'Vista panorámica del sitio arqueológico', panorama: 'sitio_arqueologico.jpg', mapPosition: [62, 42] },
  { id: 'tirimpul', label: 'Tirimpul', detail: 'Vista panorámica de Tirimpul', panorama: 'tirimpul.jpeg', mapPosition: [73, 22] },
]

type PanoramaViewer = {
  loadScene: (sceneId: string) => void
  getScene: () => string
  getHfov: () => number
  setHfov: (hfov: number) => void
  setPitch: (pitch: number) => void
  setYaw: (yaw: number) => void
  toggleFullscreen: () => void
  resize: () => void
}

const shell = document.querySelector<HTMLElement>('#recorrido')!
const canvas = document.querySelector<HTMLDivElement>('#panorama-canvas')!
const pannellum = (window as Window & {
  pannellum?: { viewer: (container: HTMLElement, config: object) => PanoramaViewer }
}).pannellum
const viewer = pannellum?.viewer(canvas, {
  default: {
    firstScene: locations[0].id,
    type: 'equirectangular',
    autoLoad: true,
    compass: true,
    showControls: false,
    hfov: 100,
    minHfov: 50,
    maxHfov: 120,
  },
  scenes: Object.fromEntries(locations.map(({ id, label, panorama }) => [
    id,
    { title: label, panorama: `${import.meta.env.BASE_URL}panoramas/${panorama}` },
  ])),
})
if (!viewer) canvas.textContent = 'No se pudo iniciar el visor 360°.'

const card = document.querySelector<HTMLDivElement>('#location-card')!
const cardTitle = card.querySelector('strong')!
const cardDetails = card.querySelector('small')!
const info = document.querySelector<HTMLButtonElement>('#toggle-info')!
const count = document.querySelector('#scene-count')!
const grid = document.querySelector('#location-grid')!
const template = document.querySelector<HTMLTemplateElement>('#location-template')!
const mapPoints = document.querySelector('#map-points')!
let activeIndex = 0

const tiles = locations.map((location, index) => {
  const tile = template.content.querySelector('button')!.cloneNode(true) as HTMLButtonElement
  tile.querySelector('.tile-number')!.textContent = String(index + 1).padStart(2, '0')
  tile.querySelector('strong')!.textContent = location.label
  tile.querySelector('small')!.textContent = location.detail
  tile.addEventListener('click', () => selectLocation(index))
  grid.append(tile)
  return tile
})

const markers = locations.map(({ label, mapPosition: [x, y] }, index) => {
  const marker = document.createElement('button')
  marker.type = 'button'
  marker.className = 'map-marker'
  marker.style.left = `${x}%`
  marker.style.top = `${y}%`
  marker.textContent = String(index + 1).padStart(2, '0')
  marker.setAttribute('aria-label', label)
  marker.title = label
  marker.addEventListener('click', () => selectLocation(index))
  mapPoints.append(marker)
  return marker
})

function showInfo(visible: boolean) {
  card.hidden = !visible
  info.setAttribute('aria-expanded', String(visible))
}

function selectLocation(index: number) {
  activeIndex = (index + locations.length) % locations.length
  const location = locations[activeIndex]
  if (viewer && viewer.getScene() !== location.id) viewer.loadScene(location.id)
  canvas.setAttribute('aria-label', `Vista 360 grados de ${location.label}`)
  cardTitle.textContent = location.label
  cardDetails.textContent = location.detail
  count.textContent = `${activeIndex + 1} / ${locations.length}`
  tiles.forEach((tile, tileIndex) => {
    const selected = tileIndex === activeIndex
    tile.classList.toggle('selected', selected)
    tile.setAttribute('aria-pressed', String(selected))
    markers[tileIndex].setAttribute('aria-pressed', String(selected))
  })
  showInfo(true)
}

function onClick(id: string, action: () => void) {
  document.getElementById(id)!.addEventListener('click', action)
}

onClick('previous', () => selectLocation(activeIndex - 1))
onClick('next', () => selectLocation(activeIndex + 1))
onClick('zoom-out', () => viewer?.setHfov(Math.min(120, viewer.getHfov() + 10)))
onClick('zoom-in', () => viewer?.setHfov(Math.max(50, viewer.getHfov() - 10)))
onClick('hide-info', () => showInfo(false))
onClick('toggle-info', () => showInfo(card.hasAttribute('hidden')))
function resetView() {
  viewer?.setYaw(0)
  viewer?.setPitch(0)
  viewer?.setHfov(100)
}
onClick('reset-view', resetView)
onClick('fullscreen', () => {
  if (document.fullscreenElement === shell) {
    void document.exitFullscreen()
  } else if (document.fullscreenEnabled) {
    void shell.requestFullscreen().catch(() => viewer?.toggleFullscreen())
  } else {
    viewer?.toggleFullscreen()
  }
})
shell.addEventListener('fullscreenchange', () => viewer?.resize())

const sound = document.querySelector<HTMLButtonElement>('#sound')!
const [volumeIcon, mutedIcon] = sound.querySelectorAll<HTMLElement>('span')
onClick('sound', () => {
  const muted = !volumeIcon.hidden
  volumeIcon.hidden = muted
  mutedIcon.hidden = !muted
  sound.setAttribute('aria-label', muted ? 'Activar sonido' : 'Silenciar')
})

selectLocation(0)
