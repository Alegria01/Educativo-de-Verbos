"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ArrowLeft, RotateCcw, CheckCircle, XCircle, Volume2 } from "lucide-react"
import { VERBS_DATABASE } from "../data/verbs-database"
import type { Verb } from "../types/verb-types"

interface FlashcardsProps {
  onBack: () => void
  knownVerbs: string[]
  failedVerbs: string[]
  onUpdateProgress: (verbId: string, isCorrect: boolean) => void
  availableVerbs?: Verb[]
}

export function Flashcards({
  onBack,
  knownVerbs,
  failedVerbs,
  onUpdateProgress,
  availableVerbs = VERBS_DATABASE,
}: FlashcardsProps) {
  const [currentVerbIndex, setCurrentVerbIndex] = useState(0)
  const [userAnswer, setUserAnswer] = useState("")
  const [showAnswer, setShowAnswer] = useState(false)
  const [feedback, setFeedback] = useState<"correct" | "incorrect" | null>(null)
  const [shuffledVerbs, setShuffledVerbs] = useState<Verb[]>([])

  useEffect(() => {
    // Shuffle verbs on component mount
    const shuffled = [...availableVerbs].sort(() => Math.random() - 0.5)
    setShuffledVerbs(shuffled)
  }, [availableVerbs])

  const currentVerb = shuffledVerbs[currentVerbIndex]

  const checkAnswer = () => {
    if (!currentVerb || !userAnswer.trim()) return

    const isCorrect = userAnswer.toLowerCase().trim() === currentVerb.spanish.toLowerCase()
    setFeedback(isCorrect ? "correct" : "incorrect")
    setShowAnswer(true)
    onUpdateProgress(currentVerb.id, isCorrect)
  }

  const nextCard = () => {
    setCurrentVerbIndex((prev) => (prev + 1) % shuffledVerbs.length)
    setUserAnswer("")
    setShowAnswer(false)
    setFeedback(null)
  }

  const playAudio = (text: string) => {
    if ("speechSynthesis" in window) {
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.lang = "en-US"
      utterance.rate = 0.8
      speechSynthesis.speak(utterance)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !showAnswer) {
      checkAnswer()
    }
  }

  if (!currentVerb) {
    return <div>Cargando...</div>
  }

  const getVerbStatus = (verbId: string) => {
    if (knownVerbs.includes(verbId)) return "known"
    if (failedVerbs.includes(verbId)) return "failed"
    return "neutral"
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 p-4">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <Button onClick={onBack} variant="outline" size="sm">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Volver
          </Button>
          <h1 className="text-3xl font-bold text-emerald-900">🧠 Flashcards</h1>
          <div className="text-sm text-gray-600">
            {currentVerbIndex + 1} / {shuffledVerbs.length}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-gray-200 rounded-full h-2 mb-6">
          <div
            className="bg-emerald-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${((currentVerbIndex + 1) / shuffledVerbs.length) * 100}%` }}
          />
        </div>

        {/* Flashcard */}
        <Card className="p-8 mb-6 bg-white/90 backdrop-blur-sm text-center">
          <div className="mb-4">
            <div
              className={`inline-block w-4 h-4 rounded-full mb-2 ${
                getVerbStatus(currentVerb.id) === "known"
                  ? "bg-green-500"
                  : getVerbStatus(currentVerb.id) === "failed"
                    ? "bg-red-500"
                    : "bg-gray-300"
              }`}
            />
          </div>

          <div className="mb-6">
            <div className="flex items-center justify-center gap-4 mb-4">
              <h2 className="text-4xl font-bold text-emerald-800">{currentVerb.infinitive}</h2>
              <Button size="sm" variant="ghost" onClick={() => playAudio(currentVerb.infinitive)} className="p-2">
                <Volume2 className="w-5 h-5" />
              </Button>
            </div>
            <p className="text-gray-600">¿Cómo se dice en español?</p>
          </div>

          {showAnswer ? (
            <div className="space-y-4">
              <div
                className={`p-4 rounded-lg ${
                  feedback === "correct" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                }`}
              >
                <div className="flex items-center justify-center gap-2 mb-2">
                  {feedback === "correct" ? <CheckCircle className="w-6 h-6" /> : <XCircle className="w-6 h-6" />}
                  <span className="font-semibold">{feedback === "correct" ? "¡Correcto!" : "Incorrecto"}</span>
                </div>
                <div className="text-lg">
                  <strong>Respuesta correcta:</strong> {currentVerb.spanish}
                </div>
                {feedback === "incorrect" && userAnswer && (
                  <div className="text-sm mt-1">
                    <strong>Tu respuesta:</strong> {userAnswer}
                  </div>
                )}
              </div>

              <div className="text-sm text-gray-600 space-y-1">
                <div>
                  <strong>Pasado:</strong> {currentVerb.past}
                </div>
                <div>
                  <strong>Participio:</strong> {currentVerb.participle}
                </div>
              </div>

              <Button onClick={nextCard} className="w-full bg-emerald-600 hover:bg-emerald-700">
                Siguiente Tarjeta →
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <Input
                value={userAnswer}
                onChange={(e) => setUserAnswer(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Escribe la traducción..."
                className="text-center text-lg"
                autoFocus
              />
              <Button
                onClick={checkAnswer}
                disabled={!userAnswer.trim()}
                className="bg-emerald-600 hover:bg-emerald-700"
              >
                Verificar Respuesta
              </Button>
            </div>
          )}
        </Card>

        {/* Controls */}
        <div className="flex justify-center gap-4">
          <Button onClick={nextCard} variant="outline">
            Siguiente Tarjeta
          </Button>
          <Button
            onClick={() => {
              const shuffled = [...availableVerbs].sort(() => Math.random() - 0.5)
              setShuffledVerbs(shuffled)
              setCurrentVerbIndex(0)
              setUserAnswer("")
              setShowAnswer(false)
              setFeedback(null)
            }}
            variant="outline"
          >
            <RotateCcw className="w-4 h-4 mr-2" />
            Mezclar
          </Button>
        </div>
      </div>
    </div>
  )
}
