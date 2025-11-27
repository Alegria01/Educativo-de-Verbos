"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowLeft, CheckCircle, XCircle, Trophy } from "lucide-react"
import { VERBS_DATABASE } from "../data/verbs-database"
import type { QuizQuestion, Verb } from "../types/verb-types"

interface QuizProps {
  onBack: () => void
  onUpdateProgress: (verbId: string, isCorrect: boolean) => void
  availableVerbs?: Verb[]
}

export function Quiz({ onBack, onUpdateProgress, availableVerbs = VERBS_DATABASE }: QuizProps) {
  const [questions, setQuestions] = useState<QuizQuestion[]>([])
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null)
  const [showResult, setShowResult] = useState(false)
  const [score, setScore] = useState(0)
  const [quizCompleted, setQuizCompleted] = useState(false)

  useEffect(() => {
    generateQuiz()
  }, [])

  const generateQuiz = () => {
    const shuffledVerbs = [...availableVerbs].sort(() => Math.random() - 0.5).slice(0, 10)
    const quizQuestions: QuizQuestion[] = shuffledVerbs.map((verb, index) => {
      const questionType = Math.random() > 0.5 ? "translation" : "conjugation"

      if (questionType === "translation") {
        // Translation question: English to Spanish
        const wrongAnswers = availableVerbs
          .filter((v) => v.id !== verb.id)
          .sort(() => Math.random() - 0.5)
          .slice(0, 3)
          .map((v) => v.spanish)

        const allOptions = [verb.spanish, ...wrongAnswers]
        const options = []
        while (allOptions.length > 0) {
          const randomIndex = Math.floor(Math.random() * allOptions.length)
          options.push(allOptions.splice(randomIndex, 1)[0])
        }

        return {
          id: `q${index}`,
          question: `¿Cómo se dice "${verb.infinitive}" en español?`,
          options,
          correctAnswer: verb.spanish,
          verb,
          type: "translation",
        }
      } else {
        // Conjugation question: Present to Past
        const wrongAnswers = availableVerbs
          .filter((v) => v.id !== verb.id)
          .sort(() => Math.random() - 0.5)
          .slice(0, 3)
          .map((v) => v.past)

        const allOptions = [verb.past, ...wrongAnswers]
        const options = []
        while (allOptions.length > 0) {
          const randomIndex = Math.floor(Math.random() * allOptions.length)
          options.push(allOptions.splice(randomIndex, 1)[0])
        }

        return {
          id: `q${index}`,
          question: `¿Cuál es el pasado de "${verb.infinitive}"?`,
          options,
          correctAnswer: verb.past,
          verb,
          type: "conjugation",
        }
      }
    })

    setQuestions(quizQuestions)
    setCurrentQuestionIndex(0)
    setScore(0)
    setQuizCompleted(false)
  }

  const handleAnswerSelect = (answer: string) => {
    if (showResult) return
    setSelectedAnswer(answer)
  }

  const handleSubmitAnswer = () => {
    if (!selectedAnswer) return

    const currentQuestion = questions[currentQuestionIndex]
    const isCorrect = selectedAnswer === currentQuestion.correctAnswer

    if (isCorrect) {
      setScore((prev) => prev + 1)
    }

    onUpdateProgress(currentQuestion.verb.id, isCorrect)
    setShowResult(true)

    setTimeout(() => {
      if (currentQuestionIndex < questions.length - 1) {
        setCurrentQuestionIndex((prev) => prev + 1)
        setSelectedAnswer(null)
        setShowResult(false)
      } else {
        setQuizCompleted(true)
      }
    }, 2000)
  }

  const restartQuiz = () => {
    generateQuiz()
    setSelectedAnswer(null)
    setShowResult(false)
  }

  if (questions.length === 0) {
    return <div>Cargando quiz...</div>
  }

  if (quizCompleted) {
    const percentage = Math.round((score / questions.length) * 100)
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-violet-100 p-4">
        <div className="max-w-2xl mx-auto">
          <Card className="p-8 text-center bg-white/90 backdrop-blur-sm">
            <Trophy className="w-16 h-16 mx-auto mb-4 text-yellow-500" />
            <h2 className="text-3xl font-bold mb-4">¡Quiz Completado!</h2>

            <div className="text-6xl font-bold mb-2 text-purple-600">
              {score}/{questions.length}
            </div>
            <div className="text-xl mb-6 text-gray-600">{percentage}% de aciertos</div>

            <div className="mb-6">
              {percentage >= 80 ? (
                <div className="text-green-600">
                  <div className="text-2xl mb-2">🎉 ¡Excelente!</div>
                  <p>Tienes un gran dominio de los verbos</p>
                </div>
              ) : percentage >= 60 ? (
                <div className="text-yellow-600">
                  <div className="text-2xl mb-2">👍 ¡Bien!</div>
                  <p>Vas por buen camino, sigue practicando</p>
                </div>
              ) : (
                <div className="text-red-600">
                  <div className="text-2xl mb-2">📚 Sigue estudiando</div>
                  <p>Practica más con las flashcards</p>
                </div>
              )}
            </div>

            <div className="flex gap-4 justify-center">
              <Button onClick={restartQuiz} className="bg-purple-600 hover:bg-purple-700">
                Repetir Quiz
              </Button>
              <Button onClick={onBack} variant="outline">
                Volver al Menú
              </Button>
            </div>
          </Card>
        </div>
      </div>
    )
  }

  const currentQuestion = questions[currentQuestionIndex]
  const isCorrect = selectedAnswer === currentQuestion.correctAnswer

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-violet-100 p-4">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <Button onClick={onBack} variant="outline" size="sm">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Volver
          </Button>
          <h1 className="text-3xl font-bold text-violet-900">🧪 Evaluación</h1>
          <div className="text-sm text-gray-600">
            {currentQuestionIndex + 1} / {questions.length}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-gray-200 rounded-full h-2 mb-6">
          <div
            className="bg-violet-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }}
          />
        </div>

        {/* Score */}
        <div className="text-center mb-6">
          <div className="text-lg font-semibold text-violet-700">
            Puntuación: {score} / {currentQuestionIndex + (showResult ? 1 : 0)}
          </div>
        </div>

        {/* Question */}
        <Card className="p-6 mb-6 bg-white/90 backdrop-blur-sm">
          <h2 className="text-xl font-semibold mb-6 text-center">{currentQuestion.question}</h2>

          <div className="space-y-3">
            {currentQuestion.options.map((option, index) => (
              <button
                key={index}
                onClick={() => handleAnswerSelect(option)}
                disabled={showResult}
                className={`w-full p-4 text-left rounded-lg border-2 transition-all ${
                  selectedAnswer === option
                    ? showResult
                      ? isCorrect && option === currentQuestion.correctAnswer
                        ? "border-green-500 bg-green-50 text-green-800"
                        : option === currentQuestion.correctAnswer
                          ? "border-green-500 bg-green-50 text-green-800"
                          : "border-red-500 bg-red-50 text-red-800"
                      : "border-violet-500 bg-violet-50"
                    : showResult && option === currentQuestion.correctAnswer
                      ? "border-green-500 bg-green-50 text-green-800"
                      : "border-gray-200 hover:border-violet-300 hover:bg-violet-50"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium">{option}</span>
                  {showResult && option === currentQuestion.correctAnswer && (
                    <CheckCircle className="w-5 h-5 text-green-600" />
                  )}
                  {showResult && selectedAnswer === option && option !== currentQuestion.correctAnswer && (
                    <XCircle className="w-5 h-5 text-red-600" />
                  )}
                </div>
              </button>
            ))}
          </div>

          {!showResult && (
            <div className="mt-6 text-center">
              <Button
                onClick={handleSubmitAnswer}
                disabled={!selectedAnswer}
                className="bg-violet-600 hover:bg-violet-700"
              >
                Confirmar Respuesta
              </Button>
            </div>
          )}

          {showResult && (
            <div
              className={`mt-6 p-4 rounded-lg text-center ${
                isCorrect ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
              }`}
            >
              <div className="flex items-center justify-center gap-2 mb-2">
                {isCorrect ? <CheckCircle className="w-6 h-6" /> : <XCircle className="w-6 h-6" />}
                <span className="font-semibold">{isCorrect ? "¡Correcto!" : "Incorrecto"}</span>
              </div>
              {!isCorrect && (
                <div>
                  La respuesta correcta es: <strong>{currentQuestion.correctAnswer}</strong>
                </div>
              )}
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}
