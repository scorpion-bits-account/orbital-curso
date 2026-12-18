import { Application, Graphics } from 'pixi.js'
import './style.css'

document.querySelector('#app').innerHTML = `
  <main class="home-screen" id="home-screen">
    <section class="intro" aria-labelledby="game-title">
      <div class="orbital-mark" aria-hidden="true">
        <span class="orbital-mark__planet"></span>
      </div>
      <p class="eyebrow">Uma jornada pelo desconhecido</p>
      <h1 id="game-title">Orbital</h1>
      <p class="description">
        Encontre seu caminho entre as estrelas. Sua próxima aventura começa aqui.
      </p>
      <button class="play-button" id="play-button" type="button">Jogar</button>
      <p class="error-message" id="error-message" role="alert" hidden></p>
    </section>
  </main>
  <section class="game-screen" id="game-screen" aria-label="Área de jogo" hidden>
    <div class="game-hud" aria-live="polite">
      <span>Pontuação</span>
      <strong id="score">0</strong>
    </div>
  </section>
`

const homeScreen = document.querySelector('#home-screen')
const gameScreen = document.querySelector('#game-screen')
const playButton = document.querySelector('#play-button')
const errorMessage = document.querySelector('#error-message')

playButton.addEventListener('click', async () => {
  playButton.disabled = true
  errorMessage.hidden = true
  gameScreen.hidden = false
  homeScreen.hidden = true

  try {
    const app = new Application()
    await app.init({
      background: '#070b16',
      resizeTo: gameScreen,
      antialias: true,
    })

    const target = new Graphics()
      .circle(0, 0, 42)
      .fill({ color: 0x303b63 })
      .circle(0, 0, 22)
      .fill({ color: 0xc5d5ff })

    const scoreElement = document.querySelector('#score')
    const targetRadius = 42
    let score = 0

    const moveTarget = () => {
      const width = app.screen.width
      const height = app.screen.height

      if (width <= targetRadius * 2 || height <= targetRadius * 2) {
        target.position.set(width / 2, height / 2)
        return
      }

      const x = targetRadius + Math.random() * (width - targetRadius * 2)
      const y = targetRadius + Math.random() * (height - targetRadius * 2)
      target.position.set(x, y)
    }

    target.eventMode = 'static'
    target.cursor = 'pointer'
    target.on('pointertap', () => {
      score += 10
      scoreElement.textContent = String(score)
      moveTarget()
    })

    moveTarget()
    app.renderer.on('resize', () => {
      if (
        app.screen.width <= targetRadius * 2 ||
        app.screen.height <= targetRadius * 2
      ) {
        target.position.set(app.screen.width / 2, app.screen.height / 2)
        return
      }

      target.position.set(
        Math.min(
          Math.max(target.position.x, targetRadius),
          app.screen.width - targetRadius,
        ),
        Math.min(
          Math.max(target.position.y, targetRadius),
          app.screen.height - targetRadius,
        ),
      )
    })
    app.stage.addChild(target)
    gameScreen.appendChild(app.canvas)
  } catch (error) {
    console.error('Não foi possível iniciar a área de jogo:', error)
    gameScreen.hidden = true
    homeScreen.hidden = false
    playButton.disabled = false
    errorMessage.textContent =
      'Não foi possível iniciar a área de jogo. Tente novamente.'
    errorMessage.hidden = false
  }
})
