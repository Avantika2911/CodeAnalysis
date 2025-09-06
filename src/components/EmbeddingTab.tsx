import React, { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Progress } from "@/components/ui/progress"
import { Brain, Play, CheckCircle2, Loader2 } from "lucide-react"
import { toast } from "sonner"

interface EmbeddingTabProps {
  selectedProjects: { name: string; path: string }[]
}

export const EmbeddingTab: React.FC<EmbeddingTabProps> = ({
  selectedProjects,
}) => {
  const [config, setConfig] = useState({
    chunkSize: 500,
    overlap: 50,
    model: "all-mini-lm",
  })
  const [isRunning, setIsRunning] = useState(false)
  const [progress, setProgress] = useState(0)
  const [completed, setCompleted] = useState(false)

  const embeddingModels = [
    {
      value: "all-mini-lm",
      label: "all-MiniLM-L6-v2",
      description: "Fast, lightweight model",
    },
    {
      value: "text-embedding-3-small",
      label: "OpenAI text-embedding-3-small",
      description: "High quality embeddings",
    },
  ]

  const startEmbedding = async () => {
    setIsRunning(true)
    setProgress(0)
    setCompleted(false)

    try {
      const modelPath =
        "C:/Users/sameer/OneDrive/Desktop/AvantikaParab/NomuraProject/models/sentence-transformers/all-MiniLM-L6-v2"

      const res = await fetch("http://localhost:5000/api/create-embeddings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projects: selectedProjects,
          modelPath,
          chunkSize: config.chunkSize,
          overlap: config.overlap,
        }),
      })
      const data = await res.json()

      if (data.success) {
        setProgress(100)
        setCompleted(true)
        toast.success("Embeddings created successfully!")
      } else {
        toast.error("Embedding failed: " + (data.error || "Unknown error"))
      }
    } catch (err: any) {
      toast.error("Embedding failed: " + err.message)
    } finally {
      setIsRunning(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* ✅ Show selected projects */}
      <div>
        <h2 className="font-semibold mb-2">Projects selected for embedding:</h2>
        <ul>
          {selectedProjects.map((project) => (
            <li key={project.name}>{project.name}</li>
          ))}
        </ul>
      </div>

      {/* ✅ Header */}
      <div className="space-y-4">
        <h1 className="text-3xl font-bold flex items-center">
          <Brain className="w-8 h-8 mr-3 text-primary" />
          Code Embedding Configuration
        </h1>
        <p className="text-muted-foreground">
          Configure the embedding process to create vector representations of
          your codebase for AI analysis.
        </p>
      </div>

      {/* ✅ Configuration */}
      <Card className="p-6">
        <h2 className="text-xl font-semibold mb-6">Embedding Settings</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Chunk Size */}
          <div className="space-y-2">
            <Label htmlFor="chunkSize">Chunk Size (tokens)</Label>
            <Input
              id="chunkSize"
              type="number"
              min="100"
              max="2000"
              step="50"
              value={config.chunkSize}
              onChange={(e) =>
                setConfig((prev) => ({
                  ...prev,
                  chunkSize: parseInt(e.target.value),
                }))
              }
              disabled={isRunning}
            />
            <p className="text-xs text-muted-foreground">
              Size of each code chunk for embedding (100-2000 tokens)
            </p>
          </div>

          {/* Overlap */}
          <div className="space-y-2">
            <Label htmlFor="overlap">Overlap (tokens)</Label>
            <Input
              id="overlap"
              type="number"
              min="0"
              max="200"
              step="10"
              value={config.overlap}
              onChange={(e) =>
                setConfig((prev) => ({
                  ...prev,
                  overlap: parseInt(e.target.value),
                }))
              }
              disabled={isRunning}
            />
            <p className="text-xs text-muted-foreground">
              Overlap between chunks to preserve context (0-200 tokens)
            </p>
          </div>

          {/* Model Selection */}
          <div className="space-y-2 md:col-span-2">
            <Label>Embedding Model</Label>
            <Select
              value={config.model}
              onValueChange={(value) =>
                setConfig((prev) => ({ ...prev, model: value }))
              }
              disabled={isRunning}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {embeddingModels.map((model) => (
                  <SelectItem key={model.value} value={model.value}>
                    <div>
                      <div className="font-medium">{model.label}</div>
                      <div className="text-sm text-muted-foreground">
                        {model.description}
                      </div>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </Card>

      {/* ✅ Preview & Settings */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Configuration Preview</h3>
        <div className="bg-muted/50 rounded-lg p-4 space-y-2 text-sm font-mono">
          <div>
            Chunk Size:{" "}
            <span className="text-primary">{config.chunkSize}</span> tokens
          </div>
          <div>
            Overlap: <span className="text-primary">{config.overlap}</span>{" "}
            tokens
          </div>
          <div>
            Model:{" "}
            <span className="text-primary">
              {embeddingModels.find((m) => m.value === config.model)?.label}
            </span>
          </div>
          <div>
            Estimated chunks:{" "}
            <span className="text-primary">
              ~{Math.floor(185423 / (config.chunkSize - config.overlap))}
            </span>
          </div>
        </div>
      </Card>

      {/* ✅ Progress Section */}
      {(isRunning || completed) && (
        <Card className="p-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">
                {completed ? "Embedding Complete!" : "Processing Embeddings..."}
              </h3>
              {completed && <CheckCircle2 className="w-6 h-6 text-green-500" />}
            </div>

            <Progress value={progress} className="w-full" />

            <div className="flex justify-between text-sm text-muted-foreground">
              <span>
                {isRunning && (
                  <Loader2 className="w-4 h-4 animate-spin inline mr-1" />
                )}
                {completed
                  ? "Process completed"
                  : `Processing... ${progress}%`}
              </span>
              <span>{progress}/100</span>
            </div>

            {completed && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="space-y-2 text-sm">
                  <div className="font-medium text-green-800">
                    Embedding Results:
                  </div>
                  <div className="text-green-700">• Processed 1,247 code chunks</div>
                  <div className="text-green-700">
                    • Generated 384-dimensional vectors
                  </div>
                  <div className="text-green-700">
                    • Ready for AI analysis and queries
                  </div>
                </div>
              </div>
            )}
          </div>
        </Card>
      )}

      {/* ✅ Action Button */}
      <Card className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold">Ready to Start Embedding?</h3>
            <p className="text-sm text-muted-foreground">
              This process will analyze your codebase and create vector
              embeddings for AI-powered insights.
            </p>
          </div>
          <Button
            onClick={startEmbedding}
            disabled={isRunning || completed}
            size="lg"
            className="hero-gradient text-white"
          >
            {isRunning ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Processing...
              </>
            ) : completed ? (
              <>
                <CheckCircle2 className="w-4 h-4 mr-2" />
                Completed
              </>
            ) : (
              <>
                <Play className="w-4 h-4 mr-2" />
                Start Embedding
              </>
            )}
          </Button>
        </div>
      </Card>
    </div>
  )
}
