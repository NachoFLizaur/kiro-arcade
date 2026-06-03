import { showMenu, enableVersionButton } from './menu'
import * as v2Module from './v2/index'
import * as v3Module from './v3/index'

const app = document.getElementById('app')!

function createCanvas(): HTMLCanvasElement {
  app.innerHTML = ''
  const canvas = document.createElement('canvas')
  canvas.width = 1000
  canvas.height = 700
  app.appendChild(canvas)
  return canvas
}

async function route() {
  const hash = window.location.hash
  if (!hash || hash === '#/' || hash === '#') {
    app.innerHTML = ''
    showMenu(app)
    enableVersionButton('v2')
    enableVersionButton('v3')
    return
  }
  if (hash === '#/v1') {
    const canvas = createCanvas()
    const { start } = await import('./v1/index')
    start(canvas)
    return
  }
  if (hash === '#/v2') {
    const canvas = createCanvas()
    v2Module.start(canvas)
    return
  }
  if (hash === '#/v3') {
    const canvas = createCanvas()
    v3Module.start(canvas)
    return
  }
  app.innerHTML = ''
  showMenu(app)
  enableVersionButton('v2')
  enableVersionButton('v3')
}

window.addEventListener('hashchange', route)
route()
