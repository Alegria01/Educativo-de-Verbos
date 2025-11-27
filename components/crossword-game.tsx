"use client"

import type React from "react"

import { useState, useEffect, useCallback } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Lightbulb, RotateCcw, Trophy, CheckCircle } from "lucide-react"
import { VERBS_DATABASE } from "../data/verbs-database"

interface CrosswordCell {
  letter: string
  isBlocked: boolean
  wordIds: string[]
  position?: { [wordId: string]: number }
  isRevealed: boolean
  userInput: string
  number?: number
}

interface CrosswordWord {
  id: string
  word: string
  clue: string
  startRow: number
  startCol: number
  direction: "horizontal" | "vertical"
  isCompleted: boolean
  verb: any
  number: number
}

interface PlacedWord {
  word: string
  startRow: number
  startCol: number
  direction: "horizontal" | "vertical"
  verb: any
}

interface Verb {
  infinitive: string
  spanish: string
  id: string
}

interface CrosswordGameProps {
  onBack: () => void
  onUpdateProgress?: (verbId: string, isCorrect: boolean) => void
  availableVerbs?: Verb[]
}

export function CrosswordGame({ onBack, onUpdateProgress, availableVerbs = VERBS_DATABASE }: CrosswordGameProps) {
  const [grid, setGrid] = useState<CrosswordCell[][]>([])
  const [words, setWords] = useState<CrosswordWord[]>([])
  const [selectedCell, setSelectedCell] = useState<{ row: number; col: number } | null>(null)
  const [selectedWord, setSelectedWord] = useState<string | null>(null)
  const [completedWords, setCompletedWords] = useState<string[]>([])
  const [score, setScore] = useState(0)
  const [hintsUsed, setHintsUsed] = useState(0)
  const [gameCompleted, setGameCompleted] = useState(false)

  const GRID_SIZE = 20

  const initializeGrid = useCallback(() => {
    const newGrid: CrosswordCell[][] = Array(GRID_SIZE)
      .fill(null)
      .map(() =>
        Array(GRID_SIZE)
          .fill(null)
          .map(() => ({
            letter: "",
            isBlocked: true,
            wordIds: [],
            position: {},
            isRevealed: false,
            userInput: "",
          })),
      )
    return newGrid
  }, [])

  const generateCrossword = useCallback(() => {
    console.log("🎯 Generando crucigrama con mejor espaciado...")

    // Seleccionar verbos apropiados (8-12 verbos para mejor espaciado)
    const suitableVerbs = availableVerbs
      .filter((verb) => verb.infinitive.length >= 3 && verb.infinitive.length <= 8)
      .sort(() => Math.random() - 0.5)
      .slice(0, 10)

    const placedWords: PlacedWord[] = []
    const newGrid = initializeGrid()

    // Función para verificar si hay espacio suficiente alrededor
    const hasSpaceAround = (
      row: number,
      col: number,
      length: number,
      direction: "horizontal" | "vertical",
      wordToPlace: string,
    ): boolean => {
      // Verificar límites con margen
      const margin = 2
      if (direction === "horizontal") {
        if (col < margin || col + length + margin > GRID_SIZE || row < margin || row + margin >= GRID_SIZE) return false

        // Verificar espacio arriba y abajo
        for (let i = -1; i <= length; i++) {
          const checkCol = col + i
          if (checkCol >= 0 && checkCol < GRID_SIZE) {
            // Verificar fila arriba
            if (row > 0 && !newGrid[row - 1][checkCol].isBlocked) {
              // Solo permitir si es intersección
              if (i < 0 || i >= length || !newGrid[row][checkCol].letter) return false
            }
            // Verificar fila abajo
            if (row < GRID_SIZE - 1 && !newGrid[row + 1][checkCol].isBlocked) {
              if (i < 0 || i >= length || !newGrid[row][checkCol].letter) return false
            }
          }
        }

        // Verificar celdas antes y después
        if (col > 0 && !newGrid[row][col - 1].isBlocked) return false
        if (col + length < GRID_SIZE && !newGrid[row][col + length].isBlocked) return false
      } else {
        // Vertical
        if (row < margin || row + length + margin > GRID_SIZE || col < margin || col + margin >= GRID_SIZE) return false

        // Verificar espacio a los lados
        for (let i = -1; i <= length; i++) {
          const checkRow = row + i
          if (checkRow >= 0 && checkRow < GRID_SIZE) {
            // Verificar columna izquierda
            if (col > 0 && !newGrid[checkRow][col - 1].isBlocked) {
              if (i < 0 || i >= length || !newGrid[checkRow][col].letter) return false
            }
            // Verificar columna derecha
            if (col < GRID_SIZE - 1 && !newGrid[checkRow][col + 1].isBlocked) {
              if (i < 0 || i >= length || !newGrid[checkRow][col].letter) return false
            }
          }
        }

        // Verificar celdas antes y después
        if (row > 0 && !newGrid[row - 1][col].isBlocked) return false
        if (row + length < GRID_SIZE && !newGrid[row + length][col].isBlocked) return false
      }

      // Verificar que las celdas estén libres o coincidan
      for (let i = 0; i < length; i++) {
        const checkRow = direction === "horizontal" ? row : row + i
        const checkCol = direction === "horizontal" ? col + i : col
        const cell = newGrid[checkRow][checkCol]

        if (!cell.isBlocked && cell.letter && cell.letter !== wordToPlace[i]) {
          return false
        }
      }

      return true
    }

    // Función para colocar una palabra en el grid
    const placeWordInGrid = (placedWord: PlacedWord, wordId: string, wordNumber: number) => {
      const { word, startRow, startCol, direction } = placedWord

      for (let i = 0; i < word.length; i++) {
        const row = direction === "horizontal" ? startRow : startRow + i
        const col = direction === "horizontal" ? startCol + i : startCol

        const currentCell = newGrid[row][col]

        newGrid[row][col] = {
          letter: word[i],
          isBlocked: false,
          wordIds: [...(currentCell.wordIds || []), wordId],
          position: { ...(currentCell.position || {}), [wordId]: i },
          isRevealed: false,
          userInput: currentCell.userInput || "",
          number: i === 0 ? wordNumber : currentCell.number,
        }
      }
    }

    // Función para verificar intersecciones
    const canIntersect = (word1: string, word2: string): { pos1: number; pos2: number; letter: string }[] => {
      const intersections = []
      for (let i = 0; i < word1.length; i++) {
        for (let j = 0; j < word2.length; j++) {
          if (word1[i] === word2[j]) {
            intersections.push({ pos1: i, pos2: j, letter: word1[i] })
          }
        }
      }
      return intersections
    }

    try {
      // 1. Primera palabra horizontal en posición más alta
      const firstVerb = suitableVerbs[0]
      const firstWord = firstVerb.infinitive.toUpperCase()

      const firstPlacement: PlacedWord = {
        word: firstWord,
        startRow: 4, // Más arriba
        startCol: Math.floor((GRID_SIZE - firstWord.length) / 2),
        direction: "horizontal",
        verb: firstVerb,
      }

      placedWords.push(firstPlacement)
      placeWordInGrid(firstPlacement, "word-0", 1)

      let wordNumber = 2
      const usedVerbIds = new Set([firstVerb.id])

      // 2. Intentar colocar más palabras con mejor espaciado
      for (let attempt = 0; attempt < 150 && placedWords.length < suitableVerbs.length; attempt++) {
        const availableVerbsFiltered = suitableVerbs.filter((v) => !usedVerbIds.has(v.id))
        if (availableVerbsFiltered.length === 0) break

        const candidateVerb = availableVerbsFiltered[Math.floor(Math.random() * availableVerbsFiltered.length)]
        const candidateWord = candidateVerb.infinitive.toUpperCase()

        let wordPlaced = false

        // Intentar intersectar con palabras existentes
        for (const existingWord of placedWords) {
          if (wordPlaced) break

          const intersections = canIntersect(existingWord.word, candidateWord)
          // Ordenar intersecciones para preferir las del medio
          intersections.sort((a, b) => {
            const aDist = Math.abs(a.pos1 - existingWord.word.length / 2)
            const bDist = Math.abs(b.pos1 - existingWord.word.length / 2)
            return aDist - bDist
          })

          for (const intersection of intersections) {
            if (wordPlaced) break

            let newRow: number, newCol: number, newDirection: "horizontal" | "vertical"

            if (existingWord.direction === "horizontal") {
              newDirection = "vertical"
              newRow = existingWord.startRow - intersection.pos2
              newCol = existingWord.startCol + intersection.pos1
            } else {
              newDirection = "horizontal"
              newRow = existingWord.startRow + intersection.pos1
              newCol = existingWord.startCol - intersection.pos2
            }

            // Verificar espacio con márgenes
            if (hasSpaceAround(newRow, newCol, candidateWord.length, newDirection, candidateWord)) {
              const newPlacement: PlacedWord = {
                word: candidateWord,
                startRow: newRow,
                startCol: newCol,
                direction: newDirection,
                verb: candidateVerb,
              }

              placedWords.push(newPlacement)
              placeWordInGrid(newPlacement, `word-${placedWords.length - 1}`, wordNumber)
              usedVerbIds.add(candidateVerb.id)
              wordNumber++
              wordPlaced = true

              console.log(`✅ Palabra ${wordNumber - 1}: ${candidateWord} (${newDirection})`)
            }
          }
        }
      }

      // 3. Ordenar palabras por posición para numerar correctamente
      const sortedWords = placedWords.sort((a, b) => {
        if (a.startRow !== b.startRow) return a.startRow - b.startRow
        return a.startCol - b.startCol
      })

      // Renumerar todas las palabras
      sortedWords.forEach((word, index) => {
        const row = word.startRow
        const col = word.startCol
        newGrid[row][col].number = index + 1
      })

      // Crear objetos CrosswordWord con números correctos
      const finalWords: CrosswordWord[] = sortedWords.map((placedWord, index) => ({
        id: `word-${index}`,
        word: placedWord.word,
        clue: placedWord.verb.spanish,
        startRow: placedWord.startRow,
        startCol: placedWord.startCol,
        direction: placedWord.direction,
        isCompleted: false,
        verb: placedWord.verb,
        number: index + 1,
      }))

      console.log(`🎉 Crucigrama generado con ${finalWords.length} palabras`)
      console.log(
        "Números:",
        finalWords.map((w) => w.number),
      )

      setWords(finalWords)
    } catch (error) {
      console.error("❌ Error generando crucigrama:", error)
    }

    setGrid(newGrid)
    setCompletedWords([])
    setScore(0)
    setHintsUsed(0)
    setGameCompleted(false)
    setSelectedCell(null)
    setSelectedWord(null)
  }, [initializeGrid, availableVerbs])

  useEffect(() => {
    generateCrossword()
  }, [])

  const handleCellClick = (row: number, col: number) => {
    const cell = grid[row][col]
    if (cell.isBlocked) return

    const hasCompletedWord = cell.wordIds.some((wordId) => completedWords.includes(wordId))
    if (hasCompletedWord) {
      return
    }

    setSelectedCell({ row, col })

    const availableWordIds = cell.wordIds.filter((wordId) => !completedWords.includes(wordId))

    if (availableWordIds.length > 1) {
      const currentWordIndex = availableWordIds.findIndex((id) => id === selectedWord)
      const nextWordIndex = (currentWordIndex + 1) % availableWordIds.length
      setSelectedWord(availableWordIds[nextWordIndex])
    } else if (availableWordIds.length === 1) {
      setSelectedWord(availableWordIds[0])
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!selectedCell || !selectedWord) return

    const { row, col } = selectedCell
    const word = words.find((w) => w.id === selectedWord)
    if (!word) return

    if (completedWords.includes(selectedWord)) {
      return
    }

    if (e.key === "Backspace") {
      handleCellInput(row, col, "")
      moveToPreviousCell(word, row, col)
    } else if (e.key === "ArrowLeft" || e.key === "ArrowRight" || e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault()
      handleArrowKey(e.key, word, row, col)
    } else if (/^[A-Za-z]$/.test(e.key)) {
      handleCellInput(row, col, e.key.toUpperCase())
      moveToNextCell(word, row, col)
    }
  }

  const handleArrowKey = (key: string, word: CrosswordWord, currentRow: number, currentCol: number) => {
    let newRow = currentRow
    let newCol = currentCol

    if (word.direction === "horizontal") {
      if (key === "ArrowLeft") newCol = Math.max(word.startCol, currentCol - 1)
      if (key === "ArrowRight") newCol = Math.min(word.startCol + word.word.length - 1, currentCol + 1)
    } else {
      if (key === "ArrowUp") newRow = Math.max(word.startRow, currentRow - 1)
      if (key === "ArrowDown") newRow = Math.min(word.startRow + word.word.length - 1, currentRow + 1)
    }

    setSelectedCell({ row: newRow, col: newCol })
  }

  const moveToNextCell = (word: CrosswordWord, currentRow: number, currentCol: number) => {
    if (word.direction === "horizontal") {
      if (currentCol < word.startCol + word.word.length - 1) {
        setSelectedCell({ row: currentRow, col: currentCol + 1 })
      }
    } else {
      if (currentRow < word.startRow + word.word.length - 1) {
        setSelectedCell({ row: currentRow + 1, col: currentCol })
      }
    }
  }

  const moveToPreviousCell = (word: CrosswordWord, currentRow: number, currentCol: number) => {
    if (word.direction === "horizontal") {
      if (currentCol > word.startCol) {
        setSelectedCell({ row: currentRow, col: currentCol - 1 })
      }
    } else {
      if (currentRow > word.startRow) {
        setSelectedCell({ row: currentRow - 1, col: currentCol })
      }
    }
  }

  const handleCellInput = (row: number, col: number, value: string) => {
    const cell = grid[row][col]

    const hasCompletedWord = cell.wordIds.some((wordId) => completedWords.includes(wordId))
    if (hasCompletedWord) {
      return
    }

    const newGrid = [...grid]
    newGrid[row][col] = {
      ...newGrid[row][col],
      userInput: value,
    }
    setGrid(newGrid)

    checkWordCompletion(newGrid)
  }

  const checkWordCompletion = (currentGrid: CrosswordCell[][]) => {
    const newCompletedWords: string[] = []

    words.forEach((word) => {
      if (completedWords.includes(word.id)) return

      let isComplete = true
      for (let i = 0; i < word.word.length; i++) {
        const row = word.direction === "horizontal" ? word.startRow : word.startRow + i
        const col = word.direction === "horizontal" ? word.startCol + i : word.startCol

        if (row >= 0 && row < GRID_SIZE && col >= 0 && col < GRID_SIZE) {
          const cell = currentGrid[row][col]
          if (cell.userInput !== word.word[i] && !cell.isRevealed) {
            isComplete = false
            break
          }
        }
      }

      if (isComplete) {
        newCompletedWords.push(word.id)
        setScore((prev) => prev + Math.max(10 - hintsUsed, 1))
        if (onUpdateProgress) {
          onUpdateProgress(word.verb.id, true)
        }
      }
    })

    if (newCompletedWords.length > 0) {
      setCompletedWords((prev) => [...prev, ...newCompletedWords])

      const totalCompleted = completedWords.length + newCompletedWords.length
      if (totalCompleted === words.length) {
        setGameCompleted(true)
      }
    }
  }

  const giveHint = (wordId: string) => {
    const word = words.find((w) => w.id === wordId)
    if (!word || completedWords.includes(wordId)) return

    const newGrid = [...grid]
    let hintGiven = false

    for (let i = 0; i < word.word.length; i++) {
      const row = word.direction === "horizontal" ? word.startRow : word.startRow + i
      const col = word.direction === "horizontal" ? word.startCol + i : word.startCol

      if (row >= 0 && row < GRID_SIZE && col >= 0 && col < GRID_SIZE) {
        const cell = newGrid[row][col]
        if (!cell.isRevealed && cell.userInput !== cell.letter) {
          newGrid[row][col] = {
            ...cell,
            isRevealed: true,
            userInput: cell.letter,
          }
          hintGiven = true
          break
        }
      }
    }

    if (hintGiven) {
      setGrid(newGrid)
      setHintsUsed((prev) => prev + 1)
      checkWordCompletion(newGrid)
    }
  }

  const getCellStyle = (row: number, col: number) => {
    const cell = grid[row][col]
    if (cell.isBlocked) return "bg-slate-200"

    let style = "bg-white border-2 border-slate-400 cursor-pointer transition-all duration-200 "

    if (cell.wordIds.some((id) => completedWords.includes(id))) {
      style = "bg-green-100 border-green-500 text-green-800 font-semibold cursor-not-allowed "
    } else {
      if (selectedCell && selectedCell.row === row && selectedCell.col === col) {
        style += "border-blue-600 bg-blue-100 shadow-lg ring-2 ring-blue-400 "
      }

      if (selectedWord && cell.wordIds.includes(selectedWord) && !completedWords.includes(selectedWord)) {
        style += "bg-blue-50 border-blue-400 "
      }

      style += "hover:bg-blue-50 hover:border-blue-500 "
    }

    if (cell.isRevealed) {
      style += "bg-yellow-100 text-blue-800 font-bold border-yellow-500 "
    }

    if (cell.wordIds.length > 1) {
      style += "ring-1 ring-purple-400 "
    }

    return style
  }

  if (gameCompleted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 p-4">
        <div className="max-w-2xl mx-auto">
          <Card className="p-8 text-center bg-white/90 backdrop-blur-sm">
            <Trophy className="w-16 h-16 mx-auto mb-4 text-yellow-500" />
            <h2 className="text-3xl font-bold mb-4">¡Crucigrama Completado!</h2>

            <div className="text-6xl font-bold mb-2 text-green-600">{score}</div>
            <div className="text-xl mb-2 text-gray-600">Puntos obtenidos</div>
            <div className="text-sm mb-6 text-gray-500">Pistas usadas: {hintsUsed}</div>

            <div className="mb-6">
              <div className="text-green-600">
                <div className="text-2xl mb-2">🎉 ¡Excelente!</div>
                <p>Has completado todos los verbos del crucigrama</p>
              </div>
            </div>

            <div className="flex gap-4 justify-center">
              <Button onClick={generateCrossword} className="bg-green-600 hover:bg-green-700">
                <RotateCcw className="w-4 h-4 mr-2" />
                Nuevo Crucigrama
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-amber-100 p-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <Button onClick={onBack} variant="outline" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Volver
            </Button>
            <h1 className="text-3xl font-bold text-amber-900">🧩 Crucigrama de Verbos</h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-sm text-gray-600">
              Completadas: {completedWords.length}/{words.length}
            </div>
            <div className="text-sm font-bold text-amber-700">Puntos: {score}</div>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
          {/* Crucigrama */}
          <div className="xl:col-span-3">
            <Card className="p-6 bg-white/90 backdrop-blur-sm">
              <div className="flex justify-center overflow-auto">
                <div
                  className="inline-grid gap-0.5 p-6 bg-slate-100 rounded-lg"
                  style={{ gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))` }}
                  onKeyDown={handleKeyDown}
                  tabIndex={0}
                >
                  {grid.map((row, rowIndex) =>
                    row.map((cell, colIndex) => (
                      <div key={`${rowIndex}-${colIndex}`} className="relative">
                        {cell.isBlocked ? (
                          <div className="w-12 h-12 bg-slate-200 rounded-sm" />
                        ) : (
                          <div className="relative">
                            <div
                              className={`w-12 h-12 flex items-center justify-center text-lg font-bold rounded-sm ${getCellStyle(rowIndex, colIndex)}`}
                              onClick={() => handleCellClick(rowIndex, colIndex)}
                            >
                              {cell.isRevealed ? cell.letter : cell.userInput}
                            </div>
                            {cell.number && (
                              <div className="absolute top-0.5 left-0.5 bg-blue-700 text-white text-[10px] rounded-br px-1 leading-tight font-bold">
                                {cell.number}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )),
                  )}
                </div>
              </div>
              <div className="mt-4 text-center text-sm text-gray-600">
                💡 Haz clic en una celda y usa el teclado para escribir
              </div>
            </Card>
          </div>

          {/* Pistas */}
          <div className="xl:col-span-1">
            <Card className="p-4 bg-white/90 backdrop-blur-sm h-fit max-h-[600px] overflow-y-auto">
              <h3 className="text-lg font-bold mb-4 text-center sticky top-0 bg-white pb-2">Pistas</h3>

              {/* Horizontales */}
              <div className="mb-6">
                <h4 className="font-semibold text-sm text-gray-700 mb-3">→ Horizontales</h4>
                <div className="space-y-2">
                  {words
                    .filter((word) => word.direction === "horizontal")
                    .sort((a, b) => a.number - b.number)
                    .map((word) => (
                      <div
                        key={word.id}
                        className={`p-2 rounded border text-xs cursor-pointer transition-all ${
                          completedWords.includes(word.id)
                            ? "bg-green-50 border-green-300"
                            : selectedWord === word.id
                              ? "bg-blue-50 border-blue-300 shadow"
                              : "bg-gray-50 border-gray-200 hover:bg-blue-25"
                        }`}
                        onClick={() => setSelectedWord(word.id)}
                      >
                        <div className="flex items-start justify-between mb-1">
                          <div className="flex items-center gap-1">
                            <span className="font-bold text-blue-600">{word.number}.</span>
                            {completedWords.includes(word.id) && <CheckCircle className="w-3 h-3 text-green-600" />}
                          </div>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={(e) => {
                              e.stopPropagation()
                              giveHint(word.id)
                            }}
                            disabled={completedWords.includes(word.id)}
                            className="p-0.5 h-5 w-5"
                          >
                            <Lightbulb className="w-3 h-3" />
                          </Button>
                        </div>
                        <div className="font-medium text-gray-800">{word.clue}</div>
                        <div className="text-[10px] text-gray-500">({word.word.length} letras)</div>
                      </div>
                    ))}
                </div>
              </div>

              {/* Verticales */}
              <div>
                <h4 className="font-semibold text-sm text-gray-700 mb-3">↓ Verticales</h4>
                <div className="space-y-2">
                  {words
                    .filter((word) => word.direction === "vertical")
                    .sort((a, b) => a.number - b.number)
                    .map((word) => (
                      <div
                        key={word.id}
                        className={`p-2 rounded border text-xs cursor-pointer transition-all ${
                          completedWords.includes(word.id)
                            ? "bg-green-50 border-green-300"
                            : selectedWord === word.id
                              ? "bg-blue-50 border-blue-300 shadow"
                              : "bg-gray-50 border-gray-200 hover:bg-blue-25"
                        }`}
                        onClick={() => setSelectedWord(word.id)}
                      >
                        <div className="flex items-start justify-between mb-1">
                          <div className="flex items-center gap-1">
                            <span className="font-bold text-blue-600">{word.number}.</span>
                            {completedWords.includes(word.id) && <CheckCircle className="w-3 h-3 text-green-600" />}
                          </div>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={(e) => {
                              e.stopPropagation()
                              giveHint(word.id)
                            }}
                            disabled={completedWords.includes(word.id)}
                            className="p-0.5 h-5 w-5"
                          >
                            <Lightbulb className="w-3 h-3" />
                          </Button>
                        </div>
                        <div className="font-medium text-gray-800">{word.clue}</div>
                        <div className="text-[10px] text-gray-500">({word.word.length} letras)</div>
                      </div>
                    ))}
                </div>
              </div>

              <div className="pt-4 border-t mt-4 sticky bottom-0 bg-white">
                <div className="text-xs text-gray-500 mb-2 text-center">Pistas: {hintsUsed}</div>
                <Button onClick={generateCrossword} variant="outline" size="sm" className="w-full bg-transparent">
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Nuevo
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
