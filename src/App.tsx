import { useReducedMotion } from 'motion/react'
import { useCallback, useEffect, useState } from 'react'
import { CoverBlurbMobile } from '@/components/cover/Cover'
import { ReadingNav } from '@/components/layout/ReadingNav'
import { CoverScroll } from '@/components/cover/CoverScroll'
import { DualIdentity } from '@/components/sections/DualIdentity'
import { Ficha } from '@/components/sections/Ficha'
import { Filme } from '@/components/sections/Filme'
import { Manifesto } from '@/components/sections/Manifesto'
import { Mural } from '@/components/sections/Mural'
import { Trajes } from '@/components/sections/Trajes'
import { IssueStack } from '@/components/selector/IssueStack'
import { CHARACTERS, getCharacter } from '@/data/characters'
import { drawHero, readLastHero, saveLastHero } from '@/lib/draw'
import { applyPalette } from '@/lib/palette'
import { ScrollTrigger } from '@/lib/gsap'
import { jumpToTop, startSmoothScroll } from '@/lib/smooth-scroll'

const initialHero = () => drawHero(CHARACTERS, readLastHero()).id

export default function App() {
  const reduced = !!useReducedMotion()
  const [currentId, setCurrentId] = useState(initialHero)
  const [drawing, setDrawing] = useState(true)
  const character = getCharacter(currentId)!

  useEffect(() => saveLastHero(currentId), [currentId])

  useEffect(() => startSmoothScroll(reduced), [reduced])

  // fontes mudam a altura dos textos: recalcula os pins quando terminam de carregar
  useEffect(() => {
    document.fonts.ready.then(() => ScrollTrigger.refresh())
  }, [])

  useEffect(() => {
    if (!drawing) applyPalette(character, reduced)
  }, [character, drawing, reduced])

  const select = useCallback(
    (id: string) => {
      if (id === currentId || drawing) return
      jumpToTop()
      setCurrentId(id)
    },
    [currentId, drawing],
  )

  const stepIssue = useCallback(
    (delta: -1 | 1) => {
      if (drawing) return
      const idx = CHARACTERS.findIndex((c) => c.id === currentId)
      if (idx === -1) return
      const target = CHARACTERS[(idx + delta + CHARACTERS.length) % CHARACTERS.length]
      jumpToTop()
      setCurrentId(target.id)
    },
    [currentId, drawing],
  )

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      const target = e.target as HTMLElement | null
      const tag = target?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) return
      // Dentro da pilha de capas as setas movem o foco entre os cards.
      if (target?.closest('[role="listbox"]')) return

      if (e.key === 'ArrowRight') {
        e.preventDefault()
        stepIssue(1)
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        stepIssue(-1)
      } else if (e.key === '/') {
        const search = document.getElementById('busca-edicoes') as HTMLInputElement | null
        if (search) {
          e.preventDefault()
          search.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' })
          search.focus({ preventScroll: true })
        }
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [reduced, stepIssue])

  const randomize = () => {
    if (drawing) return
    const hero = drawHero(CHARACTERS, currentId)
    jumpToTop()
    setCurrentId(hero.id)
    setDrawing(true)
  }

  const endDraw = useCallback(() => setDrawing(false), [])

  return (
    <div className="relative min-h-dvh">
      <ReadingNav reduced={reduced} />
      <main>
        <h1 className="sr-only">Heróis — fanzine colecionável sobre os personagens do MCU</h1>
        <CoverScroll character={character} drawing={drawing} reduced={reduced} onDrawEnd={endDraw} />
        <CoverBlurbMobile character={character} hidden={drawing} />
        <Manifesto character={character} reduced={reduced} />
        <Mural character={character} reduced={reduced} />
        <DualIdentity character={character} reduced={reduced} />
        <Trajes character={character} reduced={reduced} />
        <Filme character={character} reduced={reduced} />
        <Ficha character={character} reduced={reduced} />
        <IssueStack currentId={currentId} disabled={drawing} reduced={reduced} onSelect={select} onRandom={randomize} />
      </main>
      <Footer />
    </div>
  )
}

function Footer() {
  return (
    <footer className="flex flex-col items-center gap-4 bg-ink px-4 py-6 text-center sm:px-8">
      <p className="font-sfx text-lg tracking-wide text-paper">
        Projeto de fã, sem ligação com a Marvel Studios ou a Disney.
      </p>
      <a
        href="https://hydra-labs-studio.vercel.app"
        target="_blank"
        rel="noopener noreferrer"
        className="rounded-full opacity-85 transition-opacity hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paper"
      >
        <img
          src="/hydra-labs-selo.svg"
          alt="Desenvolvido por Hydra Labs"
          width={196}
          height={28}
          loading="lazy"
        />
      </a>
    </footer>
  )
}
