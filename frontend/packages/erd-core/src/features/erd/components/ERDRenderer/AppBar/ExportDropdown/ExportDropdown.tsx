import {
  postgresqlSchemaDeparser,
  yamlSchemaDeparser,
} from '@dlh/erd-viewer-schema'
import {
  Button,
  ChevronDown,
  Copy,
  Download,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuRoot,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  useToast,
} from '@dlh/erd-viewer-ui'
import type { FC } from 'react'
import { useSchemaOrThrow } from '../../../../../../stores'
import { fromPromise } from '../../../../../../utils/neverthrow'
import { useExportConfig } from './ExportConfigContext'
import { useExportDiagram } from './useExportDiagram'

export const ExportDropdown: FC = () => {
  const toast = useToast()
  const schema = useSchemaOrThrow()
  const { exportToPng, exportToPdf } = useExportDiagram()
  const exportConfig = useExportConfig()

  const handleCopyPostgreSQL = async () => {
    // Feature detection for clipboard API
    if (!navigator.clipboard || !navigator.clipboard?.writeText) {
      toast({
        title: 'Clipboard unavailable',
        status: 'error',
      })
      return
    }

    const result = postgresqlSchemaDeparser(schema.current)
    const ddl = result.value ? `${result.value}\n` : ''

    const clipboardResult = await fromPromise(
      navigator.clipboard.writeText(ddl),
    )

    clipboardResult.match(
      () => {
        toast({
          title: 'PostgreSQL DDL copied!',
          description: 'Schema DDL has been copied to clipboard',
          status: 'success',
        })
      },
      (error: Error) => {
        console.error('Failed to copy PostgreSQL DDL to clipboard:', error)
        toast({
          title: 'Copy failed',
          description: `Failed to copy DDL to clipboard: ${error.message}`,
          status: 'error',
        })
      },
    )
  }

  const handleCopyYaml = async () => {
    // Feature detection for clipboard API
    if (!navigator.clipboard || !navigator.clipboard?.writeText) {
      toast({
        title: 'Clipboard unavailable',
        status: 'error',
      })
      return
    }

    const yamlResult = yamlSchemaDeparser(schema.current)

    if (yamlResult.isErr()) {
      const error = yamlResult.error
      console.error('Failed to generate YAML:', error)
      toast({
        title: 'Export failed',
        description: `Failed to generate YAML: ${error.message}`,
        status: 'error',
      })
      return
    }

    const yamlContent = yamlResult.value
    const clipboardResult = await fromPromise(
      navigator.clipboard.writeText(yamlContent),
    )

    clipboardResult.match(
      () => {
        toast({
          title: 'YAML copied!',
          description: 'Schema YAML has been copied to clipboard',
          status: 'success',
        })
      },
      (error: Error) => {
        console.error('Failed to copy YAML to clipboard:', error)
        toast({
          title: 'Copy failed',
          description: `Failed to copy YAML to clipboard: ${error.message}`,
          status: 'error',
        })
      },
    )
  }

  const handleExportPng = async () => {
    const result = await exportToPng({
      watermarkLogo: exportConfig.printExportLogo,
      watermarkPosition: exportConfig.printExportLogoPosition,
    })

    result.match(
      () => {
        toast({
          title: 'PNG exported!',
          description: 'Diagram has been exported as PNG',
          status: 'success',
        })
      },
      (error: Error) => {
        console.error('Failed to export PNG:', error)
        toast({
          title: 'Export failed',
          description: error.message,
          status: 'error',
        })
      },
    )
  }

  const handleExportPdf = async () => {
    const result = await exportToPdf({
      watermarkLogo: exportConfig.printExportLogo,
      watermarkPosition: exportConfig.printExportLogoPosition,
    })

    result.match(
      () => {
        toast({
          title: 'PDF exported!',
          description: 'Diagram has been exported as PDF',
          status: 'success',
        })
      },
      (error: Error) => {
        console.error('Failed to export PDF:', error)
        toast({
          title: 'Export failed',
          description: error.message,
          status: 'error',
        })
      },
    )
  }

  return (
    <DropdownMenuRoot>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline-secondary"
          size="md"
          rightIcon={<ChevronDown size={16} />}
        >
          Export
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuPortal>
        <DropdownMenuContent align="end" sideOffset={8}>
          <DropdownMenuItem
            leftIcon={<Download size={16} />}
            onSelect={handleExportPng}
          >
            Download PNG
          </DropdownMenuItem>
          <DropdownMenuItem
            leftIcon={<Download size={16} />}
            onSelect={handleExportPdf}
          >
            Download PDF
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            leftIcon={<Copy size={16} />}
            onSelect={handleCopyPostgreSQL}
          >
            Copy PostgreSQL
          </DropdownMenuItem>
          <DropdownMenuItem
            leftIcon={<Copy size={16} />}
            onSelect={handleCopyYaml}
          >
            Copy YAML
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenuPortal>
    </DropdownMenuRoot>
  )
}
