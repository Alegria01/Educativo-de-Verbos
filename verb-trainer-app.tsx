"use client"

import { useState } from "react"
import { useLocalStorage } from "./hooks/use-local-storage"
import { MainMenu } from "./components/main-menu"
import { VerbsTable } from "./components/verbs-table"
import { Flashcards } from "./components/flashcards"
import { FailedVerbs } from "./components/failed-verbs"
import { Quiz } from "./components/quiz"
import { CrosswordGame } from "./components/crossword-game"
import VerbRainGame from "./verb-rain-game"
import { VerbSelector } from "./components/verb-selector"
import type { UserProgress } from "./types/verb-types"
import { VERBS_DATABASE } from "./data/verbs-database"

export default function VerbTrainerApp() {
  const [currentView, setCurrentView] = useState("menu")
  const [userProgress, setUserProgress] = useLocalStorage<UserProgress>("verb-progress", {
    knownVerbs: [],
    failedVerbs: [],
    totalAttempts: 0,
    correctAttempts: 0,
  })
  const [selectedVerbs, setSelectedVerbs] = useLocalStorage<string[]>("selected-verbs", [])
  const [customModeEnabled, setCustomModeEnabled] = useLocalStorage<boolean>("custom-mode-enabled", false)

  const updateProgress = (verbId: string, isCorrect: boolean) => {
    setUserProgress((prev) => {
      const newProgress = {
        ...prev,
        totalAttempts: prev.totalAttempts + 1,
        correctAttempts: prev.correctAttempts + (isCorrect ? 1 : 0),
      }

      if (isCorrect) {
        // Add to known verbs if not already there
        if (!newProgress.knownVerbs.includes(verbId)) {
          newProgress.knownVerbs = [...newProgress.knownVerbs, verbId]
        }
        // Remove from failed verbs if it was there
        newProgress.failedVerbs = newProgress.failedVerbs.filter((id) => id !== verbId)
      } else {
        // Add to failed verbs if not already there
        if (!newProgress.failedVerbs.includes(verbId)) {
          newProgress.failedVerbs = [...newProgress.failedVerbs, verbId]
        }
      }

      return newProgress
    })
  }

  const markAsLearned = (verbId: string) => {
    setUserProgress((prev) => ({
      ...prev,
      knownVerbs: [...prev.knownVerbs.filter((id) => id !== verbId), verbId],
      failedVerbs: prev.failedVerbs.filter((id) => id !== verbId),
    }))
  }

  const startPracticeMode = (verbIds: string[]) => {
    // This could be implemented to filter flashcards to only show specific verbs
    setCurrentView("flashcards")
  }

  const getFilteredVerbs = () => {
    if (customModeEnabled && selectedVerbs.length > 0) {
      return VERBS_DATABASE.filter((verb) => selectedVerbs.includes(verb.id))
    }
    return VERBS_DATABASE
  }

  const renderCurrentView = () => {
    switch (currentView) {
      case "table":
        return (
          <VerbsTable
            onBack={() => setCurrentView("menu")}
            knownVerbs={userProgress.knownVerbs}
            failedVerbs={userProgress.failedVerbs}
            availableVerbs={getFilteredVerbs()}
          />
        )
      case "flashcards":
        return (
          <Flashcards
            onBack={() => setCurrentView("menu")}
            knownVerbs={userProgress.knownVerbs}
            failedVerbs={userProgress.failedVerbs}
            onUpdateProgress={updateProgress}
            availableVerbs={getFilteredVerbs()}
          />
        )
      case "failed":
        return (
          <FailedVerbs
            onBack={() => setCurrentView("menu")}
            failedVerbs={userProgress.failedVerbs}
            onMarkAsLearned={markAsLearned}
            onStartPractice={startPracticeMode}
          />
        )
      case "quiz":
        return (
          <Quiz
            onBack={() => setCurrentView("menu")}
            onUpdateProgress={updateProgress}
            availableVerbs={getFilteredVerbs()}
          />
        )
      case "crossword":
        return (
          <CrosswordGame
            onBack={() => setCurrentView("menu")}
            onUpdateProgress={updateProgress}
            availableVerbs={getFilteredVerbs()}
          />
        )
      case "game":
        return (
          <VerbRainGame
            onBack={() => setCurrentView("menu")}
            onUpdateProgress={updateProgress}
            availableVerbs={getFilteredVerbs()}
          />
        )
      case "selector":
        return (
          <VerbSelector
            onBack={() => setCurrentView("menu")}
            selectedVerbs={selectedVerbs}
            onUpdateSelection={setSelectedVerbs}
            onToggleCustomMode={setCustomModeEnabled}
            customModeEnabled={customModeEnabled}
          />
        )
      default:
        return (
          <MainMenu
            onNavigate={setCurrentView}
            userProgress={userProgress}
            selectedVerbs={selectedVerbs}
            customModeEnabled={customModeEnabled}
          />
        )
    }
  }

  return renderCurrentView()
}
