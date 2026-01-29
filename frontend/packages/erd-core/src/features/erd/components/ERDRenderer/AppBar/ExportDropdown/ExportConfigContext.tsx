import { createContext, type FC, type ReactNode, useContext } from 'react'
import type { WatermarkPosition } from './useExportDiagram'

export type ExportConfig = {
  printExportLogo?: string | undefined
  printExportLogoPosition?: WatermarkPosition | undefined
}

const ExportConfigContext = createContext<ExportConfig | null>(null)

type ExportConfigProviderProps = {
  config: ExportConfig
  children: ReactNode
}

export const ExportConfigProvider: FC<ExportConfigProviderProps> = ({
  config,
  children,
}) => {
  return (
    <ExportConfigContext.Provider value={config}>
      {children}
    </ExportConfigContext.Provider>
  )
}

export const useExportConfig = (): ExportConfig => {
  const context = useContext(ExportConfigContext)
  return context ?? {}
}
