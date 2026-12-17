import { createBrowserRouter, createRoutesFromElements, Navigate, Outlet, Route, ScrollRestoration } from 'react-router-dom'
import { get } from 'lodash'

import { LayoutPublic } from 'libs/layout-kit/layout-public/LayoutPublic.component.tsx'
import { ViewCardIssuance } from 'modules/card-issuance/view/ViewCardIssuance.component.tsx'
// NOTE: [LOB-2061] revoke dashboard route since it requires additional changes
// import { ViewPublicDashboard } from 'modules/public-dashboard/view/ViewPublicDashboard.component'
import { ViewPublicDocumentDetail } from 'modules/public-document-detail/view/ViewPublicDocumentDetail.component.tsx'
import { ViewPublicDocuments } from 'modules/public-documents/view/ViewPublicDocuments.component.tsx'
import { ViewPublicEvents } from 'modules/public-events/view/ViewPublicEvents.component.tsx'
import { ViewFundingAudit } from 'modules/public-events-auditor/view/ViewFundingAudit.component.tsx'
import { ViewPublicLanding } from 'modules/public-landing/view/ViewPublicLanding.component.tsx'
import { ViewReportsPublic } from 'modules/public-reports/view/ViewReportsPublic.component.tsx'
import { ViewPublicResources } from 'modules/public-resources/view/ViewPublicResources.component.tsx'
import { ViewPublicResourcesGlossary } from 'modules/public-resources-glossary/view/ViewPublicResourcesGlossary.component'
import { ViewPublicResourcesUserGuide } from 'modules/public-resources-user-guide/view/ViewPublicResourcesUserGuide.component'
import { ViewPublicTransactions } from 'modules/public-transactions/view/ViewPublicTransactions.component.tsx'
import { ProtectedRoute } from 'routes/ProtectedRoute.tsx'

// NOTE: the documents module (documents, document detail and card issuance) was released by mistake.
// It is hidden from the UI until it is ready; the code and backend stay in place.
// Toggle at runtime: set VITE_IS_DOCUMENTS_ENABLED=true in the deployment env; it is
// substituted into env.global.js at container startup and read via window.env.
export const IS_DOCUMENTS_ENABLED = get(window, 'env.VITE_IS_DOCUMENTS_ENABLED') === 'true'

export const ROUTES = {
  ROOT: '/',
  // NOTE: [LOB-2061] revoke dashboard route since it requires additional changes
  // PUBLIC_DASHBOARD: 'dashboard',
  CARD_ISSUANCE: 'cards',
  PUBLIC_REPORTS: 'reports',
  PUBLIC_REPORTS_WITH_ORG: 'reports/:organisationId',
  PUBLIC_REPORT_DETAIL: 'reports/:organisationId/:txHash',
  PUBLIC_TRANSACTIONS: 'transactions',
  PUBLIC_TRANSACTIONS_WITH_ORG: 'transactions/:organisationId',
  PUBLIC_PROJECTS: 'projects',
  PUBLIC_PROJECTS_EVENTS: 'events',
  PUBLIC_PROJECTS_EVENTS_WITH_ORG: 'events/:organisationId',
  PUBLIC_PROJECTS_WITH_ORG: ':organisationId',
  PUBLIC_DOCUMENTS: 'documents',
  PUBLIC_DOCUMENTS_WITH_ORG: 'documents/:organisationId',
  PUBLIC_DOCUMENT_DETAIL: 'documents/:organisationId/detail/:documentId',
  PUBLIC_RESOURCES: 'resources',
  PUBLIC_RESOURCES_GLOSSARY: 'glossary',
  PUBLIC_RESOURCES_USERGUIDE: 'user-guide'
} as const

const createRoutePath = (routes: string[] = []) => `${ROUTES.ROOT}${routes.join('/')}`

export const PATHS = {
  ROOT: createRoutePath(),
  // NOTE: [LOB-2061] revoke dashboard route since it requires additional changes
  // PUBLIC_DASHBOARD: createRoutePath([ROUTES.PUBLIC_DASHBOARD]),
  CARD_ISSUANCE: createRoutePath([ROUTES.CARD_ISSUANCE]),
  PUBLIC_REPORTS: createRoutePath([ROUTES.PUBLIC_REPORTS]),
  PUBLIC_TRANSACTIONS: createRoutePath([ROUTES.PUBLIC_TRANSACTIONS]),
  PUBLIC_PROJECTS: createRoutePath([ROUTES.PUBLIC_PROJECTS]),
  PUBLIC_PROJECTS_EVENTS: createRoutePath([ROUTES.PUBLIC_PROJECTS, ROUTES.PUBLIC_PROJECTS_EVENTS]),
  PUBLIC_DOCUMENTS: createRoutePath([ROUTES.PUBLIC_DOCUMENTS]),
  PUBLIC_RESOURCES: createRoutePath([ROUTES.PUBLIC_RESOURCES]),
  PUBLIC_RESOURCES_GLOSSARY: createRoutePath([ROUTES.PUBLIC_RESOURCES, ROUTES.PUBLIC_RESOURCES_GLOSSARY]),
  PUBLIC_RESOURCES_USERGUIDE: createRoutePath([ROUTES.PUBLIC_RESOURCES, ROUTES.PUBLIC_RESOURCES_USERGUIDE]),
} as const

// Helper function to create paths with organisation ID
export const getOrgPath = (path: 'reports' | 'transactions' | 'projects/events' | 'projects' | 'documents', organisationId: string) => `/${path}/${organisationId}`

export const router = createBrowserRouter(
  createRoutesFromElements(
    <Route
      element={
        <>
          <ScrollRestoration />
          <Outlet />
        </>
      }
      path={ROUTES.ROOT}
    >
      <Route index element={<ViewPublicLanding />} />
      <Route element={<LayoutPublic />}>
        {/* NOTE: [LOB-2061] revoke dashboard route since it requires additional changes */}
        {/* <Route element={<ViewPublicDashboard />} path={ROUTES.PUBLIC_DASHBOARD} /> */}
        {/* No ProtectedRoute: card issuance is permissionless and every card endpoint is public. */}
        {IS_DOCUMENTS_ENABLED && <Route element={<ViewCardIssuance />} path={ROUTES.CARD_ISSUANCE} />}
        <Route element={<ProtectedRoute element={<ViewReportsPublic />} />} path={ROUTES.PUBLIC_REPORTS} />
        <Route element={<ProtectedRoute element={<ViewReportsPublic />} />} path={ROUTES.PUBLIC_REPORTS_WITH_ORG} />
        <Route element={<ProtectedRoute element={<ViewReportsPublic />} />} path={ROUTES.PUBLIC_REPORT_DETAIL} />
        <Route element={<ProtectedRoute element={<ViewPublicTransactions />} />} path={ROUTES.PUBLIC_TRANSACTIONS} />
        <Route element={<ProtectedRoute element={<ViewPublicTransactions />} />} path={ROUTES.PUBLIC_TRANSACTIONS_WITH_ORG} />
        <Route element={<Outlet />} path={ROUTES.PUBLIC_PROJECTS}>
          <Route element={<ProtectedRoute element={<ViewFundingAudit />} />} index />
          <Route element={<ProtectedRoute element={<ViewFundingAudit />} />} path={ROUTES.PUBLIC_PROJECTS_WITH_ORG} />
          <Route element={<ProtectedRoute element={<ViewPublicEvents />} />} path={ROUTES.PUBLIC_PROJECTS_EVENTS} />
          <Route element={<ProtectedRoute element={<ViewPublicEvents />} />} path={ROUTES.PUBLIC_PROJECTS_EVENTS_WITH_ORG} />
        </Route>
        {IS_DOCUMENTS_ENABLED && (
          <>
            <Route element={<ProtectedRoute element={<ViewPublicDocuments />} />} path={ROUTES.PUBLIC_DOCUMENTS} />
            <Route element={<ProtectedRoute element={<ViewPublicDocuments />} />} path={ROUTES.PUBLIC_DOCUMENTS_WITH_ORG} />
            <Route element={<ProtectedRoute element={<ViewPublicDocumentDetail />} />} path={ROUTES.PUBLIC_DOCUMENT_DETAIL} />
          </>
        )}
        <Route element={<Outlet />} path={ROUTES.PUBLIC_RESOURCES}>
          <Route element={<ViewPublicResources />} index />
          <Route element={<ViewPublicResourcesGlossary />} path={ROUTES.PUBLIC_RESOURCES_GLOSSARY} />
          <Route element={<ViewPublicResourcesUserGuide />} path={ROUTES.PUBLIC_RESOURCES_USERGUIDE} />
        </Route>
      </Route>
      <Route element={<Navigate to={PATHS.ROOT} replace />} path="*" />
    </Route>
  )
)
