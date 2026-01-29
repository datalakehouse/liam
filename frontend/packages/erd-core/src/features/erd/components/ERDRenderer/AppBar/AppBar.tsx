import {
  LiamLogoMark,
  TooltipContent,
  TooltipPortal,
  TooltipProvider,
  TooltipRoot,
  TooltipTrigger,
} from '@dlh/erd-viewer-ui'
import type { FC } from 'react'
import { useMemo } from 'react'
import { CommandPaletteTriggerButton } from '../CommandPalette'
import styles from './AppBar.module.css'
import { CopyLinkButton } from './CopyLinkButton'
import { ExportConfigProvider, ExportDropdown } from './ExportDropdown'
import { GithubButton } from './GithubButton'
import { HelpButton } from './HelpButton'
import { MenuButton } from './MenuButton'
import { ReleaseNoteButton } from './ReleaseNoteButton'
import type { AppBarConfig } from './types'

type Props = {
  config?: AppBarConfig
}

const getAppBarSettings = (config?: AppBarConfig) => ({
  logoUrl: config?.logo?.url ?? 'https://liambx.com',
  logoImgUrl: config?.logo?.imgUrl ?? '',
  logoImgHeight: config?.logo?.imgHeight ?? '',
  logoText: config?.logo?.text ?? 'Liam ERD',
  showLogoText: config?.logo?.showText !== false,
  showSearch: config?.search?.show !== false,
  showGithub: config?.github?.show !== false,
  githubUrl: config?.github?.url ?? 'https://github.com/liam-hq/liam',
  showAnnouncements: config?.announcements?.show !== false,
  announcementsUrl:
    config?.announcements?.url ?? 'https://github.com/liam-hq/liam/releases',
  showHelp: config?.help?.show !== false,
  helpItems: config?.help?.items,
  showExport: config?.export?.show !== false,
  showCopyLink: config?.copyLink?.show !== false,
  copyLinkValue: config?.copyLink?.value,
  hasCustomLogo: Boolean(config?.logo?.imgUrl),
})

export const AppBar: FC<Props> = ({ config }) => {
  const exportConfig = useMemo(
    () => ({
      printExportLogo: config?.export?.printExportLogo,
      printExportLogoPosition: config?.export?.printExportLogoPosition,
    }),
    [config?.export?.printExportLogo, config?.export?.printExportLogoPosition],
  )

  const settings = useMemo(() => getAppBarSettings(config), [config])

  if (config?.show === false) {
    return null
  }

  return (
    <header className={styles.wrapper}>
      <div className={styles.menuButtonWrapper}>
        <MenuButton />
      </div>
      <div className={styles.logoWrapper}>
        <TooltipProvider>
          <TooltipRoot>
            <TooltipTrigger asChild>
              <a
                href={settings.logoUrl}
                target="_blank"
                rel="noreferrer"
                className={styles.iconWrapper}
              >
                {settings.hasCustomLogo ? (
                  <img
                    src={settings.logoImgUrl}
                    alt="logo"
                    height={settings.logoImgHeight}
                  />
                ) : (
                  <LiamLogoMark className={styles.logo} />
                )}
              </a>
            </TooltipTrigger>
            <TooltipPortal>
              <TooltipContent sideOffset={4}>Home</TooltipContent>
            </TooltipPortal>
          </TooltipRoot>
        </TooltipProvider>
      </div>

      {settings.showLogoText && (
        <h1 className={styles.title}>{settings.logoText}</h1>
      )}

      <div className={styles.rightSide}>
        <div className={styles.iconButtonGroup}>
          {settings.showSearch && <CommandPaletteTriggerButton />}
          {settings.showGithub && <GithubButton url={settings.githubUrl} />}
          {settings.showAnnouncements && (
            <ReleaseNoteButton url={settings.announcementsUrl} />
          )}
          {settings.showHelp && (
            <HelpButton
              {...(settings.helpItems ? { items: settings.helpItems } : {})}
            />
          )}
        </div>
        {settings.showExport && (
          <ExportConfigProvider config={exportConfig}>
            <ExportDropdown />
          </ExportConfigProvider>
        )}
        {settings.showCopyLink && (
          <CopyLinkButton
            {...(settings.copyLinkValue
              ? { value: settings.copyLinkValue }
              : {})}
          />
        )}
      </div>
    </header>
  )
}
