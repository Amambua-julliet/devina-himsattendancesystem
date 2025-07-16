"use client"

import { useEffect, useRef } from "react"
import mermaid from "mermaid"

interface UseCaseDiagramProps {
  chart: string
}

export function UseCaseDiagram({ chart }: UseCaseDiagramProps) {
  const chartRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (chartRef.current) {
      mermaid.initialize({ startOnLoad: true })
      mermaid.render("mermaid-chart", chart).then(({ svg }) => {
        if (chartRef.current) {
          chartRef.current.innerHTML = svg
        }
      })
    }
  }, [chart])

  return <div ref={chartRef} />
}
