"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ArrowLeft, Search, Volume2 } from "lucide-react"
import { VERBS_DATABASE } from "../data/verbs-database"
import type { Verb } from "../types/verb" // Assuming Verb type is defined in a separate file

interface VerbsTableProps {
  onBack: () => void
  knownVerbs: string[]
  failedVerbs: string[]
  availableVerbs?: Verb[]
}

export function VerbsTable({ onBack, knownVerbs, failedVerbs, availableVerbs = VERBS_DATABASE }: VerbsTableProps) {
  const [searchTerm, setSearchTerm] = useState("")

  const filteredVerbs = availableVerbs.filter(
    (verb) =>
      verb.infinitive.toLowerCase().includes(searchTerm.toLowerCase()) ||
      verb.spanish.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const playAudio = (text: string) => {
    if ("speechSynthesis" in window) {
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.lang = "en-US"
      utterance.rate = 0.8
      speechSynthesis.speak(utterance)
    }
  }

  const getVerbStatus = (verbId: string) => {
    if (knownVerbs.includes(verbId)) return "known"
    if (failedVerbs.includes(verbId)) return "failed"
    return "neutral"
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center gap-4 mb-6">
          <Button onClick={onBack} variant="outline" size="sm">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Volver
          </Button>
          <h1 className="text-3xl font-bold text-indigo-900">📖 Lista de Verbos Regulares</h1>
        </div>

        {/* Search */}
        <Card className="p-4 mb-6 bg-white/80 backdrop-blur-sm">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
            <Input
              placeholder="Buscar verbo en inglés o español..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </Card>

        {/* Table */}
        <Card className="bg-white/80 backdrop-blur-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-indigo-50">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold text-indigo-900">Estado</th>
                  <th className="px-4 py-3 text-left font-semibold text-indigo-900">Infinitivo</th>
                  <th className="px-4 py-3 text-left font-semibold text-indigo-900">Pasado</th>
                  <th className="px-4 py-3 text-left font-semibold text-indigo-900">Participio</th>
                  <th className="px-4 py-3 text-left font-semibold text-indigo-900">Español</th>
                  <th className="px-4 py-3 text-left font-semibold text-indigo-900">Audio</th>
                </tr>
              </thead>
              <tbody>
                {filteredVerbs.map((verb, index) => {
                  const status = getVerbStatus(verb.id)
                  return (
                    <tr
                      key={verb.id}
                      className={`border-b hover:bg-gray-50 ${index % 2 === 0 ? "bg-white" : "bg-gray-50/50"}`}
                    >
                      <td className="px-4 py-3">
                        <div
                          className={`w-3 h-3 rounded-full ${
                            status === "known" ? "bg-green-500" : status === "failed" ? "bg-red-500" : "bg-gray-300"
                          }`}
                          title={
                            status === "known" ? "Conocido" : status === "failed" ? "Para repasar" : "Sin practicar"
                          }
                        />
                      </td>
                      <td className="px-4 py-3 font-medium">{verb.infinitive}</td>
                      <td className="px-4 py-3">{verb.past}</td>
                      <td className="px-4 py-3">{verb.participle}</td>
                      <td className="px-4 py-3 text-gray-700">{verb.spanish}</td>
                      <td className="px-4 py-3">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => playAudio(verb.infinitive)}
                          className="p-1 h-8 w-8"
                        >
                          <Volume2 className="w-4 h-4" />
                        </Button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </Card>

        <div className="mt-4 text-center text-gray-600">
          Mostrando {filteredVerbs.length} de {availableVerbs.length} verbos
        </div>
      </div>
    </div>
  )
}
