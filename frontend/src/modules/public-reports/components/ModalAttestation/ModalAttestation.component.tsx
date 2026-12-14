import Box from '@mui/material/Box'
import Divider from '@mui/material/Divider'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { CloseCircle, TickCircle } from 'iconsax-react'

import { Modal } from 'features/common'
import { getLegalName, useGLEIFVerification } from 'libs/hooks/useGLEIFVerification'
import { useTranslations } from 'libs/translations/hooks/useTranslations.ts'
import { ButtonCopy } from 'libs/ui-kit/components/ButtonCopy/ButtonCopy.component.tsx'
import { DetailRow } from 'libs/ui-kit/components/DetailRow/DetailRow.component.tsx'
import { LinkExplorer } from 'libs/ui-kit/components/LinkExplorer/LinkExplorer.component.tsx'
import { colors } from 'libs/ui-kit/theme/colors.ts'
import { useAttestationKinds } from 'modules/public-reports/hooks/useAttestationKinds.ts'
import { getReportPeriod } from 'modules/public-reports/utils/payload.ts'

import { ATTESTATION_CONFIG } from './ModalAttestation.consts'
import { KindIconStyled, ModalContentStyled, MonoValueStyled } from './ModalAttestation.styles'
import type { AttestationDetailsProps, ModalAttestationProps } from './ModalAttestation.types'

const AttestationDetails = ({ identity }: AttestationDetailsProps) => {
  const { t } = useTranslations()

  const { data: gleifData, isLoading: isGLEIFLoading } = useGLEIFVerification(identity.lei)

  const attestedBy = [getLegalName(gleifData), gleifData?.legalAddress?.city, gleifData?.legalAddress?.country].filter(Boolean).join(', ')

  return (
    <Stack divider={<Divider />} mt={2} pt={2} spacing={2} sx={{ borderTop: 1, borderColor: 'divider' }}>
      <DetailRow label={t({ id: 'status' })}>
        <Box alignItems="center" display="flex" gap={0.5}>
          {identity.identityVerified ? (
            <>
              <TickCircle aria-hidden color={colors.green[500]} size={20} variant="Bold" />
              <Typography fontWeight={500} variant="body1">
                {t({ id: 'verified' })}
              </Typography>
            </>
          ) : (
            <>
              <CloseCircle aria-hidden size={20} variant="Outline" />
              <Typography fontWeight={500} variant="body1">
                {t({ id: 'notVerified' })}
              </Typography>
            </>
          )}
        </Box>
      </DetailRow>
      {identity.lei && (isGLEIFLoading || attestedBy) && (
        <DetailRow label={t({ id: 'attestedBy' })}>
          <Typography fontWeight={600} variant="body1">
            {isGLEIFLoading ? t({ id: 'verifyingLEI' }) : attestedBy}
          </Typography>
        </DetailRow>
      )}
      {identity.lei && (
        <DetailRow label={t({ id: 'leiCode' })} actions={<ButtonCopy label={t({ id: 'leiCode' })} value={identity.lei} />}>
          <MonoValueStyled variant="body2">{identity.lei}</MonoValueStyled>
          <Typography color="text.secondary" variant="body2">
            {t({ id: 'leiCodeDescription' })}
          </Typography>
        </DetailRow>
      )}
      {identity.txHash && (
        <DetailRow
          label={t({ id: 'attestationTxHash' })}
          actions={
            <>
              <ButtonCopy label={t({ id: 'attestationTxHash' })} value={identity.txHash} />
              <LinkExplorer value={identity.txHash} />
            </>
          }
        >
          <MonoValueStyled variant="body2">{identity.txHash}</MonoValueStyled>
        </DetailRow>
      )}
      {identity.credentialTxHash && (
        <DetailRow
          label={t({ id: 'credentialTxHash' })}
          actions={
            <>
              <ButtonCopy label={t({ id: 'credentialTxHash' })} value={identity.credentialTxHash} />
              <LinkExplorer value={identity.credentialTxHash} />
            </>
          }
        >
          <MonoValueStyled variant="body2">{identity.credentialTxHash}</MonoValueStyled>
        </DetailRow>
      )}
    </Stack>
  )
}

export const ModalAttestation = ({ report, kind, onClose }: ModalAttestationProps) => {
  const { t } = useTranslations()

  const { identities } = useAttestationKinds(report.identities)
  const kindIdentities = identities[kind]

  const { icon: KindIcon, titleId, descriptionId } = ATTESTATION_CONFIG[kind]

  return (
    <Modal maxWidth="sm" onClose={onClose} fullWidth isOpen>
      <Modal.Header subtitle={`${t({ id: report.subType })}, ${getReportPeriod(report.intervalType, report.period, report.year)}`} hasCloseButton>
        {t({ id: 'attestation' })}
      </Modal.Header>
      <ModalContentStyled>
        <Box alignItems="center" display="flex" gap={1.5} mt={2}>
          <KindIconStyled $isAvailable={kindIdentities.length > 0}>
            <KindIcon aria-hidden size={20} variant="Outline" />
          </KindIconStyled>
          <Box display="flex" flexDirection="column">
            <Typography component="h3" variant="subtitle2">
              {t({ id: titleId })}
            </Typography>
            <Typography color="text.secondary" variant="body2">
              {kindIdentities.length ? t({ id: descriptionId }) : t({ id: 'attestationPending' })}
            </Typography>
          </Box>
        </Box>
        {kindIdentities.map((identity) => (
          <AttestationDetails key={identity.txHash ?? identity.aid} identity={identity} />
        ))}
      </ModalContentStyled>
    </Modal>
  )
}
