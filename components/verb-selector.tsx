"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { ArrowLeft, Search, CheckCircle, XCircle, RotateCcw } from "lucide-react"
import { VERBS_DATABASE } from "../data/verbs-database"

interface VerbSelectorProps {
  onBack: () => void
  selectedVerbs: string[]
  onUpdateSelection: (verbIds: string[]) => void
  onToggleCustomMode: (enabled: boolean) => void
  customModeEnabled: boolean
}

export function VerbSelector({
  onBack,
  selectedVerbs,
  onUpdateSelection,
  onToggleCustomMode,
  customModeEnabled,
}: VerbSelectorProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectAll, setSelectAll] = useState(false)

  const filteredVerbs = VERBS_DATABASE.filter(
    (verb) =>
      verb.infinitive.toLowerCase().includes(searchTerm.toLowerCase()) ||
      verb.spanish.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  useEffect(() => {
    setSelectAll(selectedVerbs.length === VERBS_DATABASE.length)
  }, [selectedVerbs])

  const handleVerbToggle = (verbId: string) => {
    const newSelection = selectedVerbs.includes(verbId)
      ? selectedVerbs.filter((id) => id !== verbId)
      : [...selectedVerbs, verbId]

    onUpdateSelection(newSelection)
  }

  const handleSelectAll = () => {
    if (selectAll) {
      onUpdateSelection([])
    } else {
      onUpdateSelection(VERBS_DATABASE.map((verb) => verb.id))
    }
  }

  const handleSelectFiltered = () => {
    const filteredIds = filteredVerbs.map((verb) => verb.id)
    const newSelection = [...new Set([...selectedVerbs, ...filteredIds])]
    onUpdateSelection(newSelection)
  }

  const handleDeselectFiltered = () => {
    const filteredIds = new Set(filteredVerbs.map((verb) => verb.id))
    const newSelection = selectedVerbs.filter((id) => !filteredIds.has(id))
    onUpdateSelection(newSelection)
  }

  const handleRandomSelection = (count: number) => {
    const shuffled = [...VERBS_DATABASE].sort(() => Math.random() - 0.5)
    const randomSelection = shuffled.slice(0, count).map((verb) => verb.id)
    onUpdateSelection(randomSelection)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-teal-100 p-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center gap-4 mb-6">
          <Button onClick={onBack} variant="outline" size="sm">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Volver
          </Button>
          <h1 className="text-3xl font-bold text-teal-900">🎯 Seleccionar Verbos</h1>
        </div>

        {/* Control Panel */}
        <Card className="p-6 mb-6 bg-white/80 backdrop-blur-sm">
          <div className="space-y-4">
            {/* Custom Mode Toggle */}
            <div className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg border border-blue-200">
              <div>
                <h3 className="font-semibold text-blue-900">Modo Personalizado</h3>
                <p className="text-sm text-blue-700">Usar solo los verbos seleccionados en todas las actividades</p>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox checked={customModeEnabled} onCheckedChange={onToggleCustomMode} id="custom-mode" />
                <label htmlFor="custom-mode" className="font-medium text-blue-900">
                  {customModeEnabled ? "Activado" : "Desactivado"}
                </label>
              </div>
            </div>

            {/* Selection Stats */}
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-600">
                <span className="font-semibold">{selectedVerbs.length}</span> de{" "}
                <span className="font-semibold">{VERBS_DATABASE.length}</span> verbos seleccionados
                {filteredVerbs.length !== VERBS_DATABASE.length && (
                  <span className="ml-2">
                    ({filteredVerbs.filter((v) => selectedVerbs.includes(v.id)).length} de {filteredVerbs.length}{" "}
                    filtrados)
                  </span>
                )}
              </div>

              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={handleSelectAll}>
                  {selectAll ? <XCircle className="w-4 h-4 mr-1" /> : <CheckCircle className="w-4 h-4 mr-1" />}
                  {selectAll ? "Deseleccionar Todo" : "Seleccionar Todo"}
                </Button>

                {searchTerm && (
                  <>
                    <Button size="sm" variant="outline" onClick={handleSelectFiltered}>
                      <CheckCircle className="w-4 h-4 mr-1" />
                      Seleccionar Filtrados
                    </Button>
                    <Button size="sm" variant="outline" onClick={handleDeselectFiltered}>
                      <XCircle className="w-4 h-4 mr-1" />
                      Deseleccionar Filtrados
                    </Button>
                  </>
                )}
              </div>
            </div>

            {/* Quick Selection */}
            <div className="flex flex-wrap gap-2">
              <span className="text-sm font-medium text-gray-700 self-center">Selección rápida:</span>
              <Button size="sm" variant="outline" onClick={() => handleRandomSelection(20)}>
                20 Aleatorios
              </Button>
              <Button size="sm" variant="outline" onClick={() => handleRandomSelection(50)}>
                50 Aleatorios
              </Button>
              <Button size="sm" variant="outline" onClick={() => handleRandomSelection(100)}>
                100 Aleatorios
              </Button>
              <Button size="sm" variant="outline" onClick={() => onUpdateSelection([])}>
                <RotateCcw className="w-4 h-4 mr-1" />
                Limpiar
              </Button>
            </div>

            {/* Search */}
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
              <Input
                placeholder="Buscar verbo en inglés o español..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </Card>

        {/* Verbs Grid */}
        <Card className="bg-white/80 backdrop-blur-sm overflow-hidden">
          <div className="p-4 bg-teal-50 border-b">
            <h3 className="font-semibold text-teal-900">Lista de Verbos ({filteredVerbs.length})</h3>
          </div>

          <div className="max-h-96 overflow-y-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 p-4">
              {filteredVerbs.map((verb) => {
                const isSelected = selectedVerbs.includes(verb.id)
                return (
                  <div
                    key={verb.id}
                    className={`p-3 rounded-lg border-2 cursor-pointer transition-all hover:shadow-md ${
                      isSelected ? "border-teal-500 bg-teal-50" : "border-gray-200 bg-white hover:border-teal-300"
                    }`}
                    onClick={() => handleVerbToggle(verb.id)}
                  >
                    <div className="flex items-center gap-3">
                      <Checkbox
                        checked={isSelected}
                        onChange={() => {}} // Controlled by parent click
                        className="pointer-events-none"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-gray-900 truncate">{verb.infinitive}</div>
                        <div className="text-sm text-gray-600 truncate">{verb.spanish}</div>
                        <div className="text-xs text-gray-500">
                          {verb.past} / {verb.participle}
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </Card>

        {/* Action Buttons */}
        <div className="mt-6 flex justify-center gap-4">
          <Button
            onClick={onBack}
            className="bg-teal-600 hover:bg-teal-700"
            disabled={customModeEnabled && selectedVerbs.length === 0}
          >
            {customModeEnabled && selectedVerbs.length === 0 ? "Selecciona al menos 1 verbo" : "Guardar Selección"}
          </Button>
        </div>
      </div>
    </div>
  )
}
