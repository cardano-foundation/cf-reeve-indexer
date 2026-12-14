import Box from '@mui/material/Box'
import Grid from '@mui/material/Grid'
import Link from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import { ExportSquare } from 'iconsax-react'

import { EXTERNAL_URLS } from 'libs/const/urls.ts'
import { CollapsibleLabelStyled, CollapsibleRowStyled, LogoContainerStyled, LogoStyled } from 'libs/layout-kit/layout-public/components/LogoSidebar/LogoSidebar.styles.tsx'
import { useTranslations } from 'libs/translations/hooks/useTranslations.ts'
import { ButtonSecondary } from 'libs/ui-kit/components/ButtonSecondary/ButtonSecondary.component.tsx'
import { LogoIcon } from 'libs/ui-kit/components/LogoIcon/LogoIcon.tsx'
import { Tooltip } from 'libs/ui-kit/components/Tooltip/Tooltip.component.tsx'

interface LogoSidebarProps {
  isSidebarOpen: boolean
}

export const LogoSidebar = ({ isSidebarOpen }: LogoSidebarProps) => {
  const { t } = useTranslations()

  const productLinkLabel = t({ id: 'sidebarProductLink' })

  return (
    <LogoContainerStyled $isSidebarOpen={isSidebarOpen}>
      <Box display="flex" flexDirection="column" alignItems="center">
        <Tooltip
          title={productLinkLabel}
          placement="right"
          arrow={false}
          disableFocusListener={isSidebarOpen}
          disableHoverListener={isSidebarOpen}
          disableInteractive={isSidebarOpen}
          disableTouchListener={isSidebarOpen}
        >
          <ButtonSecondary
            href={EXTERNAL_URLS.PRODUCT_PAGE}
            {...{ target: '_blank', rel: 'noopener noreferrer' }}
            aria-label={productLinkLabel}
            size="small"
            variant="text"
            sx={{ minWidth: 0, py: 1, px: 1.5, color: 'text.secondary' }}
          >
            <ExportSquare aria-hidden color="currentColor" size={16} />
            <CollapsibleLabelStyled $isVisible={isSidebarOpen} $gapSide="start">
              {productLinkLabel}
            </CollapsibleLabelStyled>
          </ButtonSecondary>
        </Tooltip>
        <CollapsibleRowStyled $isVisible={isSidebarOpen}>
          <Grid container spacing={1} wrap="nowrap">
            <Grid size="auto">
              <Typography component="span" variant="caption" whiteSpace="nowrap">
                {t(
                  { id: 'termsOfUseLink' },
                  {
                    terms: (chunks) => (
                      <Link href={EXTERNAL_URLS.TERMS_OF_USE} target="_blank" rel="noopener noreferrer" underline="always">
                        {chunks}
                      </Link>
                    )
                  }
                )}
              </Typography>
            </Grid>
            <Grid size="auto">
              <Typography component="span" variant="caption" whiteSpace="nowrap">
                {t(
                  { id: 'privacyPolicyLink' },
                  {
                    privacy: (chunks) => (
                      <Link href={EXTERNAL_URLS.PRIVACY_POLICY} target="_blank" rel="noopener noreferrer" underline="always">
                        {chunks}
                      </Link>
                    )
                  }
                )}
              </Typography>
            </Grid>
          </Grid>
        </CollapsibleRowStyled>
        <Box display="flex" alignItems="center" sx={{ mt: isSidebarOpen ? 2 : 1, transition: 'margin-top 0.3s ease-in-out' }}>
          <CollapsibleLabelStyled $isVisible={isSidebarOpen} $gapSide="end">
            <Typography component="span" variant="body2">
              {t({ id: 'poweredByLogoLabel' })}
            </Typography>
          </CollapsibleLabelStyled>
          <LogoStyled $isSidebarOpen={isSidebarOpen}>
            <LogoIcon />
          </LogoStyled>
        </Box>
      </Box>
    </LogoContainerStyled>
  )
}
