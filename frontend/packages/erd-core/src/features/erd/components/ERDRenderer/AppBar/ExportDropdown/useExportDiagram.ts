import { useReactFlow } from '@xyflow/react'
import { toPng } from 'html-to-image'
import { jsPDF } from 'jspdf'
import { err, ok, type Result } from 'neverthrow'
import { useCallback } from 'react'

export type WatermarkPosition =
  | 'top-left'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-right'

type ExportOptions = {
  watermarkLogo?: string | undefined
  watermarkPosition?: WatermarkPosition | undefined
}

const addWatermarkToCanvas = (
  canvas: HTMLCanvasElement,
  watermarkLogo: string,
  position: WatermarkPosition,
): Promise<HTMLCanvasElement> => {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      const ctx = canvas.getContext('2d')
      if (!ctx) {
        reject(new Error('Could not get canvas context'))
        return
      }

      const padding = 20
      const maxWatermarkWidth = Math.min(150, canvas.width * 0.15)
      const scale = maxWatermarkWidth / img.width
      const watermarkWidth = img.width * scale
      const watermarkHeight = img.height * scale

      let x: number
      let y: number

      switch (position) {
        case 'top-left':
          x = padding
          y = padding
          break
        case 'top-right':
          x = canvas.width - watermarkWidth - padding
          y = padding
          break
        case 'bottom-left':
          x = padding
          y = canvas.height - watermarkHeight - padding
          break
        case 'bottom-right':
          x = canvas.width - watermarkWidth - padding
          y = canvas.height - watermarkHeight - padding
          break
      }

      ctx.globalAlpha = 0.7
      ctx.drawImage(img, x, y, watermarkWidth, watermarkHeight)
      ctx.globalAlpha = 1.0

      resolve(canvas)
    }
    img.onerror = () => {
      reject(new Error('Failed to load watermark image'))
    }
    img.src = watermarkLogo
  })
}

const dataUrlToCanvas = (dataUrl: string): Promise<HTMLCanvasElement> => {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = img.width
      canvas.height = img.height
      const ctx = canvas.getContext('2d')
      if (!ctx) {
        reject(new Error('Could not get canvas context'))
        return
      }
      ctx.drawImage(img, 0, 0)
      resolve(canvas)
    }
    img.onerror = () => {
      reject(new Error('Failed to load image'))
    }
    img.src = dataUrl
  })
}

export const useExportDiagram = () => {
  const { getNodes } = useReactFlow()

  const getFlowElement = useCallback((): Result<HTMLElement, Error> => {
    const element = document.querySelector('.react-flow__viewport')
    if (!element) {
      return err(new Error('Could not find React Flow viewport'))
    }
    if (!(element instanceof HTMLElement)) {
      return err(new Error('React Flow viewport is not an HTMLElement'))
    }
    return ok(element)
  }, [])

  const exportToPng = useCallback(
    async (options?: ExportOptions): Promise<Result<void, Error>> => {
      const flowElementResult = getFlowElement()
      if (flowElementResult.isErr()) {
        return err(flowElementResult.error)
      }
      const flowElement = flowElementResult.value

      const nodes = getNodes()
      if (nodes.length === 0) {
        return err(new Error('No nodes to export'))
      }

      const nodesBounds = nodes.reduce(
        (bounds, node) => {
          const nodeWidth = node.measured?.width ?? node.width ?? 200
          const nodeHeight = node.measured?.height ?? node.height ?? 100
          return {
            minX: Math.min(bounds.minX, node.position.x),
            minY: Math.min(bounds.minY, node.position.y),
            maxX: Math.max(bounds.maxX, node.position.x + nodeWidth),
            maxY: Math.max(bounds.maxY, node.position.y + nodeHeight),
          }
        },
        {
          minX: Number.POSITIVE_INFINITY,
          minY: Number.POSITIVE_INFINITY,
          maxX: Number.NEGATIVE_INFINITY,
          maxY: Number.NEGATIVE_INFINITY,
        },
      )

      const padding = 50
      const width = nodesBounds.maxX - nodesBounds.minX + padding * 2
      const height = nodesBounds.maxY - nodesBounds.minY + padding * 2

      const dataUrl = await toPng(flowElement, {
        backgroundColor: '#ffffff',
        width,
        height,
        style: {
          width: `${width}px`,
          height: `${height}px`,
          transform: `translate(${-nodesBounds.minX + padding}px, ${-nodesBounds.minY + padding}px)`,
        },
      })

      let finalDataUrl = dataUrl

      if (options?.watermarkLogo) {
        const canvas = await dataUrlToCanvas(dataUrl)
        const watermarkedCanvas = await addWatermarkToCanvas(
          canvas,
          options.watermarkLogo,
          options.watermarkPosition ?? 'top-left',
        )
        finalDataUrl = watermarkedCanvas.toDataURL('image/png')
      }

      const link = document.createElement('a')
      link.download = 'erd-diagram.png'
      link.href = finalDataUrl
      link.click()

      return ok(undefined)
    },
    [getFlowElement, getNodes],
  )

  const exportToPdf = useCallback(
    async (options?: ExportOptions): Promise<Result<void, Error>> => {
      const flowElementResult = getFlowElement()
      if (flowElementResult.isErr()) {
        return err(flowElementResult.error)
      }
      const flowElement = flowElementResult.value

      const nodes = getNodes()
      if (nodes.length === 0) {
        return err(new Error('No nodes to export'))
      }

      const nodesBounds = nodes.reduce(
        (bounds, node) => {
          const nodeWidth = node.measured?.width ?? node.width ?? 200
          const nodeHeight = node.measured?.height ?? node.height ?? 100
          return {
            minX: Math.min(bounds.minX, node.position.x),
            minY: Math.min(bounds.minY, node.position.y),
            maxX: Math.max(bounds.maxX, node.position.x + nodeWidth),
            maxY: Math.max(bounds.maxY, node.position.y + nodeHeight),
          }
        },
        {
          minX: Number.POSITIVE_INFINITY,
          minY: Number.POSITIVE_INFINITY,
          maxX: Number.NEGATIVE_INFINITY,
          maxY: Number.NEGATIVE_INFINITY,
        },
      )

      const padding = 50
      const width = nodesBounds.maxX - nodesBounds.minX + padding * 2
      const height = nodesBounds.maxY - nodesBounds.minY + padding * 2

      const dataUrl = await toPng(flowElement, {
        backgroundColor: '#ffffff',
        width,
        height,
        style: {
          width: `${width}px`,
          height: `${height}px`,
          transform: `translate(${-nodesBounds.minX + padding}px, ${-nodesBounds.minY + padding}px)`,
        },
      })

      let finalDataUrl = dataUrl

      if (options?.watermarkLogo) {
        const canvas = await dataUrlToCanvas(dataUrl)
        const watermarkedCanvas = await addWatermarkToCanvas(
          canvas,
          options.watermarkLogo,
          options.watermarkPosition ?? 'top-left',
        )
        finalDataUrl = watermarkedCanvas.toDataURL('image/png')
      }

      const orientation = width > height ? 'landscape' : 'portrait'
      const pdf = new jsPDF({
        orientation,
        unit: 'px',
        format: [width, height],
      })

      pdf.addImage(finalDataUrl, 'PNG', 0, 0, width, height)
      pdf.save('erd-diagram.pdf')

      return ok(undefined)
    },
    [getFlowElement, getNodes],
  )

  return {
    exportToPng,
    exportToPdf,
  }
}
