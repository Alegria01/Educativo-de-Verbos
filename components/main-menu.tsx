"use client"

import { Card } from "@/components/ui/card"
import { Book, Brain, AlertTriangle, TestTube, Gamepad2, BarChart3, Grid3X3, Settings } from "lucide-react"
import { Button } from "@/components/ui/button"

interface MainMenuProps {
  onNavigate: (view: string) => void
  userProgress: {
    knownVerbs: string[]
    failedVerbs: string[]
    totalAttempts: number
    correctAttempts: number
  }
  selectedVerbs: string[]
  customModeEnabled: boolean
}

export function MainMenu({ onNavigate, userProgress, selectedVerbs, customModeEnabled }: MainMenuProps) {
  const successRate =
    userProgress.totalAttempts > 0 ? Math.round((userProgress.correctAttempts / userProgress.totalAttempts) * 100) : 0

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-indigo-900 mb-2">📚 Entrenador de Verbos</h1>
          <p className="text-gray-600">Aprende y practica verbos regulares en inglés</p>
        </div>

        {/* Progress Overview */}
        <Card className="p-6 mb-8 bg-white/80 backdrop-blur-sm">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <BarChart3 className="w-5 h-5" />
            Tu Progreso
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{userProgress.knownVerbs.length}</div>
              <div className="text-sm text-gray-600">Verbos Conocidos</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">{userProgress.failedVerbs.length}</div>
              <div className="text-sm text-gray-600">Para Repasar</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{userProgress.totalAttempts}</div>
              <div className="text-sm text-gray-600">Intentos Totales</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">{successRate}%</div>
              <div className="text-sm text-gray-600">Tasa de Éxito</div>
            </div>
          </div>
        </Card>

        {/* Custom Verbs Info */}
        {customModeEnabled && (
          <Card className="p-4 mb-6 bg-gradient-to-r from-green-50 to-green-100 border border-green-200">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-green-900 flex items-center gap-2">
                  <Settings className="w-4 h-4" />
                  Modo Personalizado Activo
                </h3>
                <p className="text-sm text-green-700">
                  Usando {selectedVerbs.length} verbos seleccionados en todas las actividades
                </p>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => onNavigate("selector")}
                className="border-green-300 text-green-700 hover:bg-green-50"
              >
                Modificar
              </Button>
            </div>
          </Card>
        )}

        {/* Menu Options */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card
            className="p-6 hover:shadow-lg transition-shadow cursor-pointer bg-white/80 backdrop-blur-sm"
            onClick={() => onNavigate("table")}
          >
            <div className="text-center">
              <Book className="w-12 h-12 mx-auto mb-4 text-blue-600" />
              <h3 className="text-xl font-semibold mb-2">📖 Lista de Verbos</h3>
              <p className="text-gray-600 text-sm">Explora la tabla completa de verbos regulares</p>
            </div>
          </Card>

          <Card
            className="p-6 hover:shadow-lg transition-shadow cursor-pointer bg-white/80 backdrop-blur-sm"
            onClick={() => onNavigate("flashcards")}
          >
            <div className="text-center">
              <Brain className="w-12 h-12 mx-auto mb-4 text-green-600" />
              <h3 className="text-xl font-semibold mb-2">🧠 Flashcards</h3>
              <p className="text-gray-600 text-sm">Practica con tarjetas interactivas</p>
            </div>
          </Card>

          <Card
            className="p-6 hover:shadow-lg transition-shadow cursor-pointer bg-white/80 backdrop-blur-sm"
            onClick={() => onNavigate("failed")}
          >
            <div className="text-center">
              <AlertTriangle className="w-12 h-12 mx-auto mb-4 text-red-600" />
              <h3 className="text-xl font-semibold mb-2">❌ Verbos Fallados</h3>
              <p className="text-gray-600 text-sm">Repasa los verbos que necesitas practicar</p>
              {userProgress.failedVerbs.length > 0 && (
                <div className="mt-2 bg-red-100 text-red-800 px-2 py-1 rounded-full text-xs">
                  {userProgress.failedVerbs.length} verbos
                </div>
              )}
            </div>
          </Card>

          <Card
            className="p-6 hover:shadow-lg transition-shadow cursor-pointer bg-white/80 backdrop-blur-sm"
            onClick={() => onNavigate("quiz")}
          >
            <div className="text-center">
              <TestTube className="w-12 h-12 mx-auto mb-4 text-purple-600" />
              <h3 className="text-xl font-semibold mb-2">🧪 Evaluación</h3>
              <p className="text-gray-600 text-sm">Pon a prueba tus conocimientos</p>
            </div>
          </Card>

          <Card
            className="p-6 hover:shadow-lg transition-shadow cursor-pointer bg-white/80 backdrop-blur-sm"
            onClick={() => onNavigate("crossword")}
          >
            <div className="text-center">
              <Grid3X3 className="w-12 h-12 mx-auto mb-4 text-orange-600" />
              <h3 className="text-xl font-semibold mb-2">🧩 Crucigrama</h3>
              <p className="text-gray-600 text-sm">Resuelve crucigramas de verbos</p>
            </div>
          </Card>

          <Card
            className="p-6 hover:shadow-lg transition-shadow cursor-pointer bg-white/80 backdrop-blur-sm"
            onClick={() => onNavigate("selector")}
          >
            <div className="text-center">
              <Settings className="w-12 h-12 mx-auto mb-4 text-teal-600" />
              <h3 className="text-xl font-semibold mb-2">🎯 Seleccionar Verbos</h3>
              <p className="text-gray-600 text-sm">Personaliza qué verbos practicar</p>
              {customModeEnabled && (
                <div className="mt-2 bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs">
                  {selectedVerbs.length} verbos activos
                </div>
              )}
            </div>
          </Card>

          <Card
            className="p-6 hover:shadow-lg transition-shadow cursor-pointer bg-white/80 backdrop-blur-sm"
            onClick={() => onNavigate("game")}
          >
            <div className="text-center">
              <Gamepad2 className="w-12 h-12 mx-auto mb-4 text-pink-600" />
              <h3 className="text-xl font-semibold mb-2">🎮 Lluvia de Verbos</h3>
              <p className="text-gray-600 text-sm">Juega el divertido juego de verbos que caen</p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
