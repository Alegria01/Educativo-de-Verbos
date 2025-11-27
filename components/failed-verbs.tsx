"use client"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowLeft, CheckCircle, RotateCcw } from "lucide-react"
import { VERBS_DATABASE } from "../data/verbs-database"

interface FailedVerbsProps {
  onBack: () => void
  failedVerbs: string[]
  onMarkAsLearned: (verbId: string) => void
  onStartPractice: (verbIds: string[]) => void
}

export function FailedVerbs({ onBack, failedVerbs, onMarkAsLearned, onStartPractice }: FailedVerbsProps) {
  const failedVerbsData = VERBS_DATABASE.filter((verb) => failedVerbs.includes(verb.id))

  if (failedVerbs.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-rose-100 p-4">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center gap-4 mb-6">
            <Button onClick={onBack} variant="outline" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Volver
            </Button>
            <h1 className="text-3xl font-bold text-rose-900">❌ Verbos para Repasar</h1>
          </div>

          <Card className="p-8 text-center bg-white/90 backdrop-blur-sm">
            <div className="text-6xl mb-4">🎉</div>
            <h2 className="text-2xl font-bold text-green-600 mb-2">¡Excelente trabajo!</h2>
            <p className="text-gray-600 mb-6">
              No tienes verbos pendientes de repasar. Sigue practicando para mantener tu nivel.
            </p>
            <Button onClick={onBack} className="bg-green-600 hover:bg-green-700">
              Continuar Practicando
            </Button>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-rose-100 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <Button onClick={onBack} variant="outline" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Volver
            </Button>
            <h1 className="text-3xl font-bold text-rose-900">❌ Verbos para Repasar</h1>
          </div>
          <div className="text-sm text-gray-600">{failedVerbs.length} verbos pendientes</div>
        </div>

        <Card className="p-4 mb-6 bg-white/90 backdrop-blur-sm">
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => onStartPractice(failedVerbs)} className="bg-rose-600 hover:bg-rose-700">
              <RotateCcw className="w-4 h-4 mr-2" />
              Practicar Todos
            </Button>
          </div>
        </Card>

        <div className="grid gap-4">
          {failedVerbsData.map((verb) => (
            <Card key={verb.id} className="p-4 bg-white/90 backdrop-blur-sm">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                      <div className="text-sm text-gray-500">Infinitivo</div>
                      <div className="font-semibold">{verb.infinitive}</div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-500">Pasado</div>
                      <div className="font-semibold">{verb.past}</div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-500">Participio</div>
                      <div className="font-semibold">{verb.participle}</div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-500">Español</div>
                      <div className="font-semibold text-rose-700">{verb.spanish}</div>
                    </div>
                  </div>
                </div>
                <div className="ml-4">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => onMarkAsLearned(verb.id)}
                    className="text-green-600 border-green-600 hover:bg-green-50"
                  >
                    <CheckCircle className="w-4 h-4 mr-1" />
                    Aprendido
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
