"use client"

import type React from "react"

import { useState, useEffect, useCallback, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { Heart, Star, Trophy, Play, Pause, RotateCcw, ArrowLeft } from "lucide-react"

interface Verb {
  id: string
  infinitive: string
  past: string
  participle: string
  spanish: string
}

interface FallingWord {
  id: string
  word: string
  translation: string
  wordType: "english-to-spanish" | "spanish-to-english" | "spanish-to-past" | "spanish-to-participle"
  x: number
  y: number
  isSpecial: boolean
  speed: number
  verbId?: string
}

const VERBS: Verb[] = [
  { id: "1", infinitive: "like", past: "liked", participle: "liked", spanish: "gustar" },
  { id: "2", infinitive: "want", past: "wanted", participle: "wanted", spanish: "querer" },
  { id: "3", infinitive: "need", past: "needed", participle: "needed", spanish: "necesitar" },
  { id: "4", infinitive: "look", past: "looked", participle: "looked", spanish: "mirar" },
  { id: "5", infinitive: "call", past: "called", participle: "called", spanish: "llamar" },
  { id: "6", infinitive: "use", past: "used", participle: "used", spanish: "usar" },
  { id: "7", infinitive: "try", past: "tried", participle: "tried", spanish: "intentar" },
  { id: "8", infinitive: "work", past: "worked", participle: "worked", spanish: "trabajar" },
  { id: "9", infinitive: "play", past: "played", participle: "played", spanish: "jugar" },
  { id: "10", infinitive: "move", past: "moved", participle: "moved", spanish: "mover" },
  { id: "11", infinitive: "live", past: "lived", participle: "lived", spanish: "vivir" },
  { id: "12", infinitive: "open", past: "opened", participle: "opened", spanish: "abrir" },
  { id: "13", infinitive: "talk", past: "talked", participle: "talked", spanish: "hablar" },
  { id: "14", infinitive: "close", past: "closed", participle: "closed", spanish: "cerrar" },
  { id: "15", infinitive: "show", past: "showed", participle: "showed", spanish: "mostrar" },
  { id: "16", infinitive: "change", past: "changed", participle: "changed", spanish: "cambiar" },
  { id: "17", infinitive: "turn", past: "turned", participle: "turned", spanish: "girar" },
  { id: "18", infinitive: "start", past: "started", participle: "started", spanish: "empezar" },
  { id: "19", infinitive: "help", past: "helped", participle: "helped", spanish: "ayudar" },
  { id: "20", infinitive: "watch", past: "watched", participle: "watched", spanish: "ver" },
  { id: "21", infinitive: "stop", past: "stopped", participle: "stopped", spanish: "detener" },
  { id: "22", infinitive: "ask", past: "asked", participle: "asked", spanish: "preguntar" },
  { id: "23", infinitive: "answer", past: "answered", participle: "answered", spanish: "responder" },
  { id: "24", infinitive: "wait", past: "waited", participle: "waited", spanish: "esperar" },
  { id: "25", infinitive: "learn", past: "learned", participle: "learned", spanish: "aprender" },
  { id: "26", infinitive: "clean", past: "cleaned", participle: "cleaned", spanish: "limpiar" },
  { id: "27", infinitive: "study", past: "studied", participle: "studied", spanish: "estudiar" },
  { id: "28", infinitive: "dance", past: "danced", participle: "danced", spanish: "bailar" },
  { id: "29", infinitive: "travel", past: "traveled", participle: "traveled", spanish: "viajar" },
  { id: "30", infinitive: "visit", past: "visited", participle: "visited", spanish: "visitar" },
]

const DIFFICULTY_SETTINGS = {
  1: {
    baseSpeed: 0.4,
    maxSpeed: 0.8,
    spawnRate: 3500,
    name: "Principiante",
  },
  2: {
    baseSpeed: 0.7,
    maxSpeed: 1.2,
    spawnRate: 2500,
    name: "Intermedio",
  },
  3: {
    baseSpeed: 1.0,
    maxSpeed: 1.6,
    spawnRate: 1800,
    name: "Avanzado",
  },
}

const VERBS_PER_PHASE = 30
const PHASE_TRANSITION_DURATION = 6000 // 6 segundos para leer bien

interface VerbRainGameProps {
  onBack?: () => void
  onUpdateProgress?: (verbId: string, isCorrect: boolean) => void
  availableVerbs?: Verb[]
}

export default function VerbRainGame({ onBack, onUpdateProgress, availableVerbs = VERBS }: VerbRainGameProps) {
  const [gameState, setGameState] = useState<"menu" | "playing" | "paused" | "gameOver">("menu")
  const [lives, setLives] = useState(3)
  const [score, setScore] = useState(0)
  const [level, setLevel] = useState(1)
  const [initialLevel, setInitialLevel] = useState(1)
  const [fallingWords, setFallingWords] = useState<FallingWord[]>([])
  const [currentInput, setCurrentInput] = useState("")
  const [feedback, setFeedback] = useState<{ type: "correct" | "incorrect" | "special" | null; message: string }>({
    type: null,
    message: "",
  })
  const [gamePhase, setGamePhase] = useState<1 | 2 | 3>(1)
  const [phaseTransition, setPhaseTransition] = useState(false)
  const [verbsInCurrentPhase, setVerbsInCurrentPhase] = useState(0)
  const [usedVerbsInPhase, setUsedVerbsInPhase] = useState<string[]>([])
  const [failedVerbs, setFailedVerbs] = useState<string[]>([])
  const [phaseSpeedReduction, setPhaseSpeedReduction] = useState(0)

  const gameAreaRef = useRef<HTMLDivElement>(null)
  const spawnTimerRef = useRef<NodeJS.Timeout>()
  const inputRef = useRef<HTMLInputElement>(null)

  const createFallingWord = useCallback(() => {
    const availableVerbsFiltered = availableVerbs.filter((verb) => !usedVerbsInPhase.includes(verb.id))
    const verbsToUse = availableVerbsFiltered.length < 3 ? availableVerbs : availableVerbsFiltered
    const verb = verbsToUse[Math.floor(Math.random() * verbsToUse.length)]
    const isSpecial = Math.random() < 0.15

    setUsedVerbsInPhase((prev) => [...prev, verb.id])

    let wordToShow: string
    let translation: string
    let wordType: FallingWord["wordType"]

    if (gamePhase === 1) {
      // Fase 1: Inglés ↔ Español (aleatorio)
      if (Math.random() < 0.5) {
        wordToShow = verb.infinitive
        translation = verb.spanish
        wordType = "english-to-spanish"
      } else {
        wordToShow = verb.spanish
        translation = verb.infinitive
        wordType = "spanish-to-english"
      }
    } else if (gamePhase === 2) {
      // Fase 2: Español → Pasado/Participio
      wordToShow = verb.spanish
      if (Math.random() < 0.5) {
        translation = verb.past
        wordType = "spanish-to-past"
      } else {
        translation = verb.participle
        wordType = "spanish-to-participle"
      }
    } else {
      // Fase 3: Combinación de todo
      const randomType = Math.random()
      if (randomType < 0.33) {
        wordToShow = verb.infinitive
        translation = verb.spanish
        wordType = "english-to-spanish"
      } else if (randomType < 0.66) {
        wordToShow = verb.spanish
        translation = verb.infinitive
        wordType = "spanish-to-english"
      } else {
        wordToShow = verb.spanish
        if (Math.random() < 0.5) {
          translation = verb.past
          wordType = "spanish-to-past"
        } else {
          translation = verb.participle
          wordType = "spanish-to-participle"
        }
      }
    }

    // Calcular velocidad
    const currentDifficulty = DIFFICULTY_SETTINGS[initialLevel as keyof typeof DIFFICULTY_SETTINGS]
    const progressFactor = Math.min(score / 500, 1)
    const baseSpeed =
      currentDifficulty.baseSpeed + (currentDifficulty.maxSpeed - currentDifficulty.baseSpeed) * progressFactor

    // En fase 3, mantener velocidad baja
    let currentSpeed = baseSpeed - phaseSpeedReduction
    if (gamePhase === 3) {
      currentSpeed = Math.max(currentSpeed, currentDifficulty.baseSpeed * 0.5) // Velocidad baja constante en fase 3
    } else {
      currentSpeed = Math.max(currentSpeed, currentDifficulty.baseSpeed * 0.4)
    }

    const word: FallingWord = {
      id: Math.random().toString(36).substr(2, 9),
      word: wordToShow,
      translation: translation,
      wordType: wordType,
      x: Math.random() * 80 + 10,
      y: -10,
      isSpecial,
      speed: currentSpeed,
      verbId: verb.id,
    }

    return word
  }, [gamePhase, usedVerbsInPhase, score, initialLevel, phaseSpeedReduction, availableVerbs])

  const spawnWord = useCallback(() => {
    if (gameState === "playing") {
      setFallingWords((prev) => [...prev, createFallingWord()])
    }
  }, [gameState, createFallingWord])

  const updateGame = useCallback(() => {
    if (gameState !== "playing") return

    setFallingWords((prev) => {
      const updated = prev.map((word) => ({
        ...word,
        y: word.y + word.speed,
      }))

      const wordsOnGround = updated.filter((word) => word.y > 100)
      const remainingWords = updated.filter((word) => word.y <= 100)

      if (wordsOnGround.length > 0) {
        const newFailedVerbs = wordsOnGround
          .filter((word) => word.verbId)
          .map((word) => word.verbId!)
          .filter((verbId) => !failedVerbs.includes(verbId))

        if (newFailedVerbs.length > 0) {
          setFailedVerbs((prev) => [...prev, ...newFailedVerbs])
        }

        setLives((prevLives) => {
          const newLives = prevLives - wordsOnGround.length
          if (newLives <= 0) {
            setGameState("gameOver")
          }
          return Math.max(0, newLives)
        })

        setFeedback({ type: "incorrect", message: "¡Palabra perdida!" })
        setTimeout(() => setFeedback({ type: null, message: "" }), 1000)
      }

      return remainingWords
    })
  }, [gameState, failedVerbs])

  useEffect(() => {
    if (failedVerbs.length > 0 && onUpdateProgress) {
      failedVerbs.forEach((verbId) => {
        onUpdateProgress(verbId, false)
      })
      setFailedVerbs([])
    }
  }, [failedVerbs, onUpdateProgress])

  const checkAnswer = useCallback(() => {
    if (!currentInput.trim()) return

    const matchedWordIndex = fallingWords.findIndex(
      (word) => word.translation.toLowerCase() === currentInput.toLowerCase().trim(),
    )

    if (matchedWordIndex !== -1) {
      const matchedWord = fallingWords[matchedWordIndex]

      setFallingWords((prev) => prev.filter((_, index) => index !== matchedWordIndex))

      if (onUpdateProgress && matchedWord.verbId) {
        onUpdateProgress(matchedWord.verbId, true)
      }

      setVerbsInCurrentPhase((prev) => prev + 1)

      if (matchedWord.isSpecial) {
        setLives((prev) => prev + 1)
        setScore((prev) => prev + 20)
        setFeedback({ type: "special", message: "¡Vida extra! +20 puntos" })
      } else {
        setScore((prev) => prev + 10)
        setFeedback({ type: "correct", message: "¡Correcto! +10 puntos" })
      }

      setTimeout(() => setFeedback({ type: null, message: "" }), 1000)
    } else {
      if (fallingWords.length > 0) {
        const closestWord = fallingWords.reduce((closest, current) => (current.y > closest.y ? current : closest))
        if (closestWord.verbId && onUpdateProgress) {
          onUpdateProgress(closestWord.verbId, false)
        }
      }

      setFeedback({ type: "incorrect", message: "Respuesta incorrecta" })
      setTimeout(() => setFeedback({ type: null, message: "" }), 1000)
    }

    setCurrentInput("")
  }, [currentInput, fallingWords, onUpdateProgress])

  const startGame = useCallback(() => {
    setGameState("playing")
    setLives(3)
    setScore(0)
    setLevel(initialLevel)
    setFallingWords([])
    setCurrentInput("")
    setFeedback({ type: null, message: "" })
    setGamePhase(1)
    setVerbsInCurrentPhase(0)
    setUsedVerbsInPhase([])
    setPhaseTransition(false)
    setFailedVerbs([])
    setPhaseSpeedReduction(0)
  }, [initialLevel])

  const pauseGame = useCallback(() => {
    setGameState(gameState === "playing" ? "paused" : "playing")
  }, [gameState])

  const resetGame = useCallback(() => {
    setGameState("menu")
    setLives(3)
    setScore(0)
    setLevel(1)
    setInitialLevel(1)
    setFallingWords([])
    setCurrentInput("")
    setFeedback({ type: null, message: "" })
    setFailedVerbs([])
    setPhaseSpeedReduction(0)
  }, [])

  useEffect(() => {
    if (gameState === "playing") {
      const gameInterval = setInterval(() => {
        updateGame()
      }, 50)
      return () => clearInterval(gameInterval)
    }
  }, [gameState, updateGame])

  useEffect(() => {
    if (gameState === "playing") {
      const spawnRate = DIFFICULTY_SETTINGS[level as keyof typeof DIFFICULTY_SETTINGS].spawnRate
      spawnTimerRef.current = setInterval(spawnWord, spawnRate)
    }

    return () => {
      if (spawnTimerRef.current) {
        clearInterval(spawnTimerRef.current)
      }
    }
  }, [gameState, level, spawnWord])

  useEffect(() => {
    if (gameState === "playing") {
      const interval = setInterval(() => {
        if (inputRef.current && document.activeElement !== inputRef.current) {
          inputRef.current.focus()
        }
      }, 100)
      return () => clearInterval(interval)
    }
  }, [gameState])

  useEffect(() => {
    const newDisplayLevel = Math.floor(score / 100) + initialLevel
    if (newDisplayLevel !== level && newDisplayLevel <= initialLevel + 2) {
      setLevel(newDisplayLevel)
      setFeedback({ type: "special", message: `¡Progreso ${newDisplayLevel}!` })
      setTimeout(() => setFeedback({ type: null, message: "" }), 2000)
    }
  }, [score, level, initialLevel])

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      checkAnswer()
    }
  }

  useEffect(() => {
    if (gameState === "playing" && inputRef.current) {
      inputRef.current.focus()
    }
  }, [gameState])

  // Manejar transiciones de fase CON PAUSA AUTOMÁTICA
  useEffect(() => {
    if (verbsInCurrentPhase >= VERBS_PER_PHASE && gameState === "playing" && !phaseTransition) {
      setPhaseTransition(true)

      // LIMPIAR VERBOS DE LA FASE ANTERIOR
      setFallingWords([])

      let phaseMessage = ""
      let nextPhase: 1 | 2 | 3 = 1
      let shouldPause = false

      if (gamePhase === 1) {
        nextPhase = 2
        shouldPause = true // PAUSAR para fase 2
        phaseMessage =
          "🇪🇸 ¡FASE 2!\n\nInicia nueva fase: Español → Pasado/Participio\n\nLos verbos aparecerán en ESPAÑOL\nEscribe la forma en PASADO o PARTICIPIO\n\n¡Prepárate para el cambio!"
      } else if (gamePhase === 2) {
        nextPhase = 3
        shouldPause = true // PAUSAR para fase 3
        phaseMessage =
          "🎯 ¡FASE 3 - DESAFÍO FINAL!\n\nInicia nueva fase: Combinación Total\n\n🔵 Azul (Inglés) → Escribe en Español\n🟢 Verde (Español) → Escribe en Inglés\n🟡 Amarillo (Español) → Escribe Pasado/Participio\n\n¡Fíjate en los colores!"
      } else {
        // Fase 3 completada, reiniciar sin pausa
        nextPhase = 1
        shouldPause = false
        phaseMessage =
          "🎉 ¡CICLO COMPLETADO!\n\nInicia nueva fase: Inglés ↔ Español\n\nComenzando nuevo ciclo...\n\n¡Excelente trabajo!"
      }

      // PAUSAR EL JUEGO si es necesario
      if (shouldPause) {
        setGameState("paused")
      }

      setFeedback({
        type: "special",
        message: phaseMessage,
      })

      // Aplicar reducción de velocidad MÁS AGRESIVA para nuevas fases
      if (shouldPause) {
        setPhaseSpeedReduction(0.7) // Reducción mayor para fases 2 y 3
      } else {
        setPhaseSpeedReduction(0.5) // Reducción normal para reinicio de ciclo
      }

      setTimeout(() => {
        setGamePhase(nextPhase)
        setVerbsInCurrentPhase(0)
        setUsedVerbsInPhase([])
        setPhaseTransition(false)
        setFeedback({ type: null, message: "" })

        // Si estaba pausado, reanudar automáticamente
        if (shouldPause) {
          setGameState("playing")
        }

        // Restaurar velocidad gradualmente - RECUPERACIÓN MÁS LENTA (40 segundos total)
        if (shouldPause) {
          // Recuperación más lenta para fases 2 y 3: 10s → 20s → 30s → 40s
          setTimeout(() => setPhaseSpeedReduction(0.5), 10000) // 10s
          setTimeout(() => setPhaseSpeedReduction(0.3), 20000) // 20s
          setTimeout(() => setPhaseSpeedReduction(0.15), 30000) // 30s
          setTimeout(() => setPhaseSpeedReduction(0), 40000) // 40s - velocidad normal
        } else {
          // Recuperación normal para reinicio de ciclo
          setTimeout(() => setPhaseSpeedReduction(0.35), 3000)
          setTimeout(() => setPhaseSpeedReduction(0.2), 6000)
          setTimeout(() => setPhaseSpeedReduction(0.1), 9000)
          setTimeout(() => setPhaseSpeedReduction(0), 12000)
        }
      }, PHASE_TRANSITION_DURATION)
    }
  }, [verbsInCurrentPhase, gameState, phaseTransition, gamePhase])

  const getWordStyle = (word: FallingWord) => {
    const baseStyle = "px-4 py-2 rounded-lg font-bold text-lg border-2 "

    if (word.isSpecial) {
      return (
        baseStyle +
        "animate-pulse bg-gradient-to-r from-yellow-400 to-orange-500 text-white shadow-lg shadow-yellow-400/50 border-yellow-300"
      )
    }

    // Colores según el tipo de palabra
    switch (word.wordType) {
      case "english-to-spanish":
        return baseStyle + "bg-blue-100 text-blue-800 border-blue-300" // Azul para inglés
      case "spanish-to-english":
        return baseStyle + "bg-green-100 text-green-800 border-green-300" // Verde para español→inglés
      case "spanish-to-past":
      case "spanish-to-participle":
        return baseStyle + "bg-yellow-100 text-yellow-800 border-yellow-300" // Amarillo para conjugaciones
      default:
        return baseStyle + "bg-white text-gray-800 border-gray-300"
    }
  }

  const getPhaseDescription = () => {
    switch (gamePhase) {
      case 1:
        return "🔄 Fase 1: Inglés ↔ Español"
      case 2:
        return "🇪🇸 Fase 2: Español → Pasado/Participio"
      case 3:
        return "🎯 Fase 3: Combinación Total"
      default:
        return "🎮 Juego"
    }
  }

  const getInputPlaceholder = () => {
    switch (gamePhase) {
      case 1:
        return "Traduce la palabra..."
      case 2:
        return "Escribe en pasado o participio..."
      case 3:
        return "¡Fíjate en el color!"
      default:
        return "Escribe aquí..."
    }
  }

  if (gameState === "menu") {
    return (
      <div className="min-h-screen bg-gradient-to-b from-purple-400 via-pink-500 to-red-500 flex items-center justify-center p-4">
        <Card className="p-8 max-w-md w-full text-center bg-white/90 backdrop-blur-sm">
          <div className="mb-6">
            <h1 className="text-4xl font-bold text-purple-800 mb-2">🌧️ Lluvia de Verbos</h1>
            <p className="text-gray-600">¡Aprende verbos regulares en inglés!</p>
          </div>

          <div className="mb-6 text-left">
            <h3 className="font-bold text-lg mb-2">📖 Sistema de 3 Fases:</h3>
            <ul className="text-sm space-y-1 text-gray-700">
              <li>
                • <strong>Fase 1:</strong> Inglés ↔ Español (30 verbos)
              </li>
              <li>
                • <strong>Fase 2:</strong> Español → Pasado/Participio (30 verbos)
              </li>
              <li>
                • <strong>Fase 3:</strong> Combinación total con colores
              </li>
              <li>• ⭐ Palabras brillantes = vida extra</li>
              <li>• Cada 100 puntos subes de nivel</li>
            </ul>
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium mb-2">Nivel de dificultad:</label>
            <div className="flex gap-2">
              {[1, 2, 3].map((lvl) => (
                <Button
                  key={lvl}
                  variant={level === lvl ? "default" : "outline"}
                  size="sm"
                  onClick={() => {
                    setLevel(lvl)
                    setInitialLevel(lvl)
                  }}
                  className="flex-1"
                >
                  {DIFFICULTY_SETTINGS[lvl as keyof typeof DIFFICULTY_SETTINGS].name}
                </Button>
              ))}
            </div>
          </div>

          {onBack && (
            <Button onClick={onBack} variant="outline" className="w-full mb-4 bg-transparent">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Volver al Menú Principal
            </Button>
          )}
          <Button onClick={startGame} className="w-full bg-purple-600 hover:bg-purple-700">
            <Play className="w-4 h-4 mr-2" />
            ¡Comenzar Juego!
          </Button>
        </Card>
      </div>
    )
  }

  if (gameState === "gameOver") {
    return (
      <div className="min-h-screen bg-gradient-to-b from-red-400 via-pink-500 to-purple-500 flex items-center justify-center p-4">
        <Card className="p-8 max-w-lg w-full text-center bg-white/90 backdrop-blur-sm">
          <div className="mb-6">
            <h1 className="text-4xl font-bold text-red-600 mb-2">💔 Juego Terminado</h1>
            <div className="text-6xl mb-4">😵</div>
          </div>

          <div className="mb-6 space-y-2">
            <div className="flex items-center justify-center gap-2">
              <Trophy className="w-5 h-5 text-yellow-500" />
              <span className="text-xl font-bold">Puntuación Final: {score}</span>
            </div>
            <div className="text-gray-600">Llegaste hasta: {getPhaseDescription()}</div>
          </div>

          <div className="space-y-3">
            <Button onClick={startGame} className="w-full bg-green-600 hover:bg-green-700">
              <RotateCcw className="w-4 h-4 mr-2" />
              Reintentar
            </Button>
            <div className="flex gap-3">
              <Button onClick={resetGame} variant="outline" className="flex-1 bg-transparent">
                Menú del Juego
              </Button>
              {onBack && (
                <Button onClick={onBack} variant="outline" className="flex-1 bg-transparent">
                  Menú Principal
                </Button>
              )}
            </div>
          </div>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-400 via-purple-500 to-pink-500 relative overflow-hidden">
      {/* Game UI */}
      <div className="absolute top-4 left-4 right-4 z-10">
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-4 bg-white/80 backdrop-blur-sm rounded-lg p-2">
            <div className="flex items-center gap-1">
              {[...Array(3)].map((_, i) => (
                <Heart key={i} className={`w-6 h-6 ${i < lives ? "text-red-500 fill-red-500" : "text-gray-300"}`} />
              ))}
            </div>
            <div className="text-sm font-bold">Vidas: {lives}</div>
          </div>

          <div className="flex items-center gap-4 bg-white/80 backdrop-blur-sm rounded-lg p-2">
            <div className="flex items-center gap-1">
              <Trophy className="w-5 h-5 text-yellow-500" />
              <span className="font-bold">{score}</span>
            </div>
            <div className="text-sm">
              <div>
                Nivel {level}: {DIFFICULTY_SETTINGS[level as keyof typeof DIFFICULTY_SETTINGS].name}
              </div>
              <div className="text-xs text-gray-600">
                {getPhaseDescription()} ({verbsInCurrentPhase}/{VERBS_PER_PHASE})
              </div>
            </div>
          </div>

          <div className="flex gap-2">
            {onBack && (
              <Button size="sm" onClick={onBack} variant="outline" className="bg-white/80">
                <ArrowLeft className="w-4 h-4" />
              </Button>
            )}
            <Button size="sm" onClick={pauseGame} variant="outline" className="bg-white/80">
              {gameState === "playing" ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </Button>
            <Button size="sm" onClick={resetGame} variant="outline" className="bg-white/80">
              <RotateCcw className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Feedback */}
        {feedback.type && (
          <div
            className={`text-center p-4 rounded-lg font-bold text-white mb-4 max-w-md mx-auto ${
              feedback.type === "correct"
                ? "bg-green-500"
                : feedback.type === "special"
                  ? "bg-yellow-500"
                  : "bg-red-500"
            }`}
            style={{ whiteSpace: "pre-line" }}
          >
            {feedback.message}
          </div>
        )}
      </div>

      {/* Game Area */}
      <div ref={gameAreaRef} className="relative w-full h-screen pt-32 pb-20">
        {fallingWords.map((word) => (
          <div
            key={word.id}
            className={`absolute transition-all duration-100 ${getWordStyle(word)}`}
            style={{
              left: `${word.x}%`,
              top: `${word.y}%`,
              transform: "translateX(-50%)",
            }}
          >
            {word.isSpecial && <Star className="w-4 h-4 inline mr-1 text-white" />}
            {word.word}
            {word.isSpecial && <Star className="w-4 h-4 inline ml-1 text-white" />}
          </div>
        ))}
      </div>

      {/* Input Area */}
      <div className="absolute bottom-4 left-4 right-4">
        <div className="max-w-md mx-auto">
          <div className="bg-white/90 backdrop-blur-sm rounded-lg p-4">
            <div className="text-center mb-2 text-sm text-gray-600">
              {gamePhase === 3 && "🔵 Azul: Inglés→Español | 🟢 Verde: Español→Inglés | 🟡 Amarillo: Conjugación"}
              {gamePhase !== 3 && getPhaseDescription()}
            </div>
            <Input
              ref={inputRef}
              value={currentInput}
              onChange={(e) => setCurrentInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder={getInputPlaceholder()}
              className="text-center text-lg font-bold"
              disabled={gameState !== "playing"}
              autoFocus
            />
          </div>
        </div>
      </div>

      {/* Pause Overlay */}
      {gameState === "paused" && (
        <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-20">
          <Card className="p-8 text-center bg-white/90 backdrop-blur-sm max-w-md">
            {phaseTransition ? (
              <>
                <h2 className="text-2xl font-bold mb-4">🔄 Cambio de Fase</h2>
                <div className="text-gray-600 mb-4" style={{ whiteSpace: "pre-line" }}>
                  {feedback.message}
                </div>
                <div className="text-sm text-gray-500">
                  El juego se reanudará automáticamente con velocidad reducida...
                </div>
              </>
            ) : (
              <>
                <h2 className="text-2xl font-bold mb-4">⏸️ Juego Pausado</h2>
                <Button onClick={pauseGame} className="bg-purple-600 hover:bg-purple-700">
                  <Play className="w-4 h-4 mr-2" />
                  Continuar
                </Button>
              </>
            )}
          </Card>
        </div>
      )}
    </div>
  )
}
