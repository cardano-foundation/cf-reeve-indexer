package org.cardanofoundation.reeve.indexer.service.keri;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.test.util.ReflectionTestUtils;

import id.veridian.signify.app.clienting.SignifyClient;
import id.veridian.signify.app.coring.Coring;
import id.veridian.signify.generated.keria.model.KeyEvent;
import id.veridian.signify.generated.keria.model.KeyEventRecord;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import org.cardanofoundation.reeve.indexer.config.CredentialSchema;
import org.cardanofoundation.reeve.indexer.config.CredentialSchemaRegistry;
import org.cardanofoundation.reeve.indexer.config.KeriProperties;
import org.cardanofoundation.reeve.indexer.model.entity.CredentialEntity;
import org.cardanofoundation.reeve.indexer.model.entity.DocumentEntity;
import org.cardanofoundation.reeve.indexer.model.entity.IdentityEventEntity;
import org.cardanofoundation.reeve.indexer.model.entity.ReportEntity;
import org.cardanofoundation.reeve.indexer.model.repository.CredentialRepository;
import org.cardanofoundation.reeve.indexer.model.repository.DocumentRepository;
import org.cardanofoundation.reeve.indexer.model.repository.ReportRepository;

/**
 * Covers the parts of {@link KeriService} that don't require fabricating a real CESR/KEL stream:
 * the schema gate + exception isolation in {@code verifyCredentialEntity}, and the report/document
 * correlation + shared ATTEST gate in {@code verifyIdentityTx}. Also covers {@code
 * readPresentedCredential}, whose whole point is that it makes no trust decision — those cases
 * assert the ABSENCE of the checks the card ceremony used to run, so they need only ACDC-shaped
 * maps, not an accepted chain.
 *
 * <p>TODO(test): the chained (vLEI, trusted-root walk) and standalone (trusted-issuer + revocation)
 * trust-path branches inside {@code verifyCredentialEntity} require a parsed CESR chain
 * ({@code CESRStreamUtil.parseCESRData}) containing vcp/iss/ACDC-shaped events plus a mocked
 * {@code registries().verify(...)} round trip. Hand-building a minimal-but-accepted synthetic
 * chain for both trust models proved brittle to keep in lockstep with the parser's internals, so
 * those branches are intentionally left uncovered here rather than shipping fragile tests.
 */
class KeriServiceTest {

    private ReportRepository reportRepository;
    private DocumentRepository documentRepository;
    private CredentialRepository credentialRepository;
    private CredentialSchemaRegistry credentialSchemaRegistry;
    private KeriProperties keriProperties;
    private SignifyClient signifyClient;
    private AttestationPayloadSaidFactory payloadSaidFactory;

    @BeforeEach
    void setUp() {
        reportRepository = mock(ReportRepository.class);
        documentRepository = mock(DocumentRepository.class);
        credentialRepository = mock(CredentialRepository.class);
        credentialSchemaRegistry = mock(CredentialSchemaRegistry.class);
        keriProperties = new KeriProperties();
        signifyClient = mock(SignifyClient.class);
        // The wallet-anchored path has its own test below; unstubbed, this returns null, which these
        // legacy-path tests read as "no wallet SAID to compare".
        payloadSaidFactory = mock(AttestationPayloadSaidFactory.class);
    }

    private KeriService service(Optional<SignifyClient> client, boolean keriEnabled) {
        KeriService keriService = new KeriService(client, keriProperties, credentialSchemaRegistry,
                payloadSaidFactory, reportRepository, documentRepository, credentialRepository);
        ReflectionTestUtils.setField(keriService, "keriEnabled", keriEnabled);
        return keriService;
    }

    /** A KEL whose event at index 0 anchors {@code dataHash} in its {@code a[0]} seal (the plain
     *  string-seal shape {@code verifyEvent} checks first). */
    private static List<KeyEventRecord> kelAnchoring(String dataHash) {
        KeyEvent ked = new KeyEvent();
        ked.setA(List.of(dataHash));
        KeyEventRecord record = new KeyEventRecord();
        record.setKed(ked);
        return List.of(record);
    }

    // ------------------------------------------------------------------
    // verifyCredentialEntity
    // ------------------------------------------------------------------

    @Test
    void verifyCredentialEntityRejectsAnUnknownSchemaWithoutTouchingCesrOrOobis() {
        when(credentialSchemaRegistry.forSaid("unknown-said")).thenReturn(Optional.empty());
        KeriService keriService = service(Optional.of(signifyClient), true);

        CredentialEntity entity = CredentialEntity.builder()
                .prefixId("EPrefix1")
                .schemaSaid("unknown-said")
                .credentialChain("[\"deadbeef\"]")
                .build();

        keriService.verifyCredentialEntity(entity, null);

        assertEquals(Boolean.FALSE, entity.getValid());
        // Bailing out on the schema gate must happen before any OOBI resolution or CESR/registry
        // work touches the signify client.
        verifyNoInteractions(signifyClient);
        verify(credentialSchemaRegistry, never()).all();
    }

    @Test
    void verifyCredentialEntityIsolatesACollaboratorExceptionAndDoesNotPropagate() {
        CredentialSchema schema = new CredentialSchema("SAID1", "Test Schema", false, List.of(), List.of(),
                List.of("http://oobi.example/1"));
        when(credentialSchemaRegistry.forSaid("SAID1")).thenReturn(Optional.of(schema));
        when(credentialSchemaRegistry.all()).thenReturn(List.of(schema));
        // Deliberately blow up the signify client mid-flow (OOBI resolution, which runs before any
        // CESR parsing) to prove verifyCredentialEntity isolates a collaborator failure per-item
        // instead of letting it propagate and abort the surrounding metadata batch.
        when(signifyClient.oobis()).thenThrow(new RuntimeException("boom - signify client unreachable"));

        KeriService keriService = service(Optional.of(signifyClient), true);
        CredentialEntity entity = CredentialEntity.builder()
                .prefixId("EPrefix1")
                .schemaSaid("SAID1")
                .credentialChain("[\"deadbeef\"]")
                .build();

        assertDoesNotThrow(() -> keriService.verifyCredentialEntity(entity, null));

        assertEquals(Boolean.FALSE, entity.getValid());
        verify(signifyClient, atLeastOnce()).oobis();
    }

    // ------------------------------------------------------------------
    // verifyIdentityTx
    // ------------------------------------------------------------------

    @Test
    void verifyIdentityTxIsANoOpWhenKeriIsDisabled() {
        KeriService keriService = service(Optional.of(signifyClient), false);
        IdentityEventEntity identityEntity = IdentityEventEntity.builder()
                .txHash("tx1").sequenceNumber("0").dataHash("hash-abc").identifier("EAID1")
                .type("ATTEST").build();

        keriService.verifyIdentityTx(identityEntity);

        verifyNoInteractions(reportRepository, documentRepository, credentialRepository, signifyClient);
    }

    @Test
    void verifyIdentityTxDoesNotVerifyOrSaveWhenMetadataHashDiffersFromDataHash() {
        KeriService keriService = service(Optional.of(signifyClient), true);
        ReportEntity report = ReportEntity.builder().id(1L).txHash("tx1")
                .metadataHash("some-other-hash").organisationId("org-1").build();
        when(reportRepository.findByTxHash("tx1")).thenReturn(Optional.of(report));

        IdentityEventEntity identityEntity = IdentityEventEntity.builder()
                .txHash("tx1").sequenceNumber("0").dataHash("hash-abc").identifier("EAID1")
                .type("ATTEST").build();

        keriService.verifyIdentityTx(identityEntity);

        assertFalse(report.isIdentityVerified());
        verify(reportRepository, never()).save(any());
        verifyNoInteractions(documentRepository, credentialRepository, signifyClient);
    }

    @Test
    void verifyIdentityTxIsANoOpWhenNeitherReportNorDocumentMatchesTheTxHash() {
        KeriService keriService = service(Optional.of(signifyClient), true);
        when(reportRepository.findByTxHash("tx1")).thenReturn(Optional.empty());
        when(documentRepository.findByTxHash("tx1")).thenReturn(Optional.empty());

        IdentityEventEntity identityEntity = IdentityEventEntity.builder()
                .txHash("tx1").sequenceNumber("0").dataHash("hash-abc").identifier("EAID1")
                .type("ATTEST").build();

        keriService.verifyIdentityTx(identityEntity);

        verify(reportRepository, never()).save(any());
        verify(documentRepository, never()).save(any());
        verifyNoInteractions(credentialRepository);
    }

    @Test
    void verifyIdentityTxVerifiesAndSavesAMatchingReport() {
        Coring.KeyEvents keyEvents = mock(Coring.KeyEvents.class);
        when(signifyClient.keyEvents()).thenReturn(keyEvents);
        mockKeyEventsGet(keyEvents, "EAID1", kelAnchoring("hash-abc"));

        KeriService keriService = service(Optional.of(signifyClient), true);
        ReportEntity report = ReportEntity.builder().id(1L).txHash("tx1")
                .metadataHash("hash-abc").organisationId("org-1").build();
        when(reportRepository.findByTxHash("tx1")).thenReturn(Optional.of(report));
        when(credentialRepository.findById("EAID1"))
                .thenReturn(Optional.of(CredentialEntity.builder().prefixId("EAID1").valid(true).build()));

        IdentityEventEntity identityEntity = IdentityEventEntity.builder()
                .txHash("tx1").sequenceNumber("0").dataHash("hash-abc").identifier("EAID1")
                .type("ATTEST").build();

        keriService.verifyIdentityTx(identityEntity);

        assertTrue(report.isIdentityVerified());
        assertEquals("EAID1", report.getIdentifier());
        verify(reportRepository).save(report);
    }

    @Test
    void verifyIdentityTxVerifiesAndSavesAMatchingDocumentWhenNoReportMatches() {
        Coring.KeyEvents keyEvents = mock(Coring.KeyEvents.class);
        when(signifyClient.keyEvents()).thenReturn(keyEvents);
        mockKeyEventsGet(keyEvents, "EAID1", kelAnchoring("hash-abc"));

        KeriService keriService = service(Optional.of(signifyClient), true);
        when(reportRepository.findByTxHash("tx1")).thenReturn(Optional.empty());
        DocumentEntity document = DocumentEntity.builder().txHash("tx1")
                .metadataHash("hash-abc").documentId("doc-1").organisationId("org-1").build();
        when(documentRepository.findByTxHash("tx1")).thenReturn(Optional.of(document));
        when(credentialRepository.findById("EAID1"))
                .thenReturn(Optional.of(CredentialEntity.builder().prefixId("EAID1").valid(true).build()));

        IdentityEventEntity identityEntity = IdentityEventEntity.builder()
                .txHash("tx1").sequenceNumber("0").dataHash("hash-abc").identifier("EAID1")
                .type("ATTEST").build();

        keriService.verifyIdentityTx(identityEntity);

        assertTrue(document.isIdentityVerified());
        assertEquals("EAID1", document.getIdentifier());
        verify(documentRepository).save(document);
    }

    @Test
    void verifyIdentityTxCorrelatesAWalletAttestedReportByTheWrappedPayloadSaid() {
        // Report Publish & Attest: the wallet seals the payload SAID wrapping the report's 1447 digest,
        // exactly like a wallet-attested document.
        Coring.KeyEvents keyEvents = mock(Coring.KeyEvents.class);
        when(signifyClient.keyEvents()).thenReturn(keyEvents);
        mockKeyEventsGet(keyEvents, "EAID1", kelAnchoring("wallet-payload-said"));

        KeriService keriService = service(Optional.of(signifyClient), true);
        ReportEntity report = ReportEntity.builder().id(1L).txHash("tx1")
                .metadataHash("hash-abc").organisationId("org-1").build();
        when(reportRepository.findByTxHash("tx1")).thenReturn(Optional.of(report));
        when(credentialRepository.findById("EAID1"))
                .thenReturn(Optional.of(CredentialEntity.builder().prefixId("EAID1").valid(true).build()));
        when(payloadSaidFactory.expectedPayloadSaid("hash-abc", "EAID1")).thenReturn("wallet-payload-said");

        IdentityEventEntity identityEntity = IdentityEventEntity.builder()
                .txHash("tx1").sequenceNumber("0").dataHash("wallet-payload-said").identifier("EAID1")
                .type("ATTEST").build();

        keriService.verifyIdentityTx(identityEntity);

        assertTrue(report.isIdentityVerified());
        assertEquals("EAID1", report.getIdentifier());
        verify(reportRepository).save(report);
        verify(documentRepository, never()).findByTxHash(any());
    }

    @Test
    void verifyIdentityTxLeavesAReportUnverifiedWhenNeitherContractMatches() {
        KeriService keriService = service(Optional.of(signifyClient), true);
        ReportEntity report = ReportEntity.builder().id(1L).txHash("tx1")
                .metadataHash("hash-abc").organisationId("org-1").build();
        when(reportRepository.findByTxHash("tx1")).thenReturn(Optional.of(report));
        when(payloadSaidFactory.expectedPayloadSaid("hash-abc", "EAID1")).thenReturn("another-payload-said");

        IdentityEventEntity identityEntity = IdentityEventEntity.builder()
                .txHash("tx1").sequenceNumber("0").dataHash("wallet-payload-said").identifier("EAID1")
                .type("ATTEST").build();

        keriService.verifyIdentityTx(identityEntity);

        assertFalse(report.isIdentityVerified());
        verify(reportRepository, never()).save(any());
        verifyNoInteractions(credentialRepository);
    }

    @Test
    void verifyIdentityTxCorrelatesAWalletAttestationByTheWrappedPayloadSaid() {
        // The wallet seals the SAID of the payload WRAPPING the manifest digest, not the digest itself,
        // so the raw equality above cannot match it. This second contract is what covers that, and it
        // needs nothing but the on-chain metadata hash — no envelope fetch, no deferred retry.
        Coring.KeyEvents keyEvents = mock(Coring.KeyEvents.class);
        when(signifyClient.keyEvents()).thenReturn(keyEvents);
        mockKeyEventsGet(keyEvents, "EAID1", kelAnchoring("wallet-payload-said"));

        KeriService keriService = service(Optional.of(signifyClient), true);
        when(reportRepository.findByTxHash("tx1")).thenReturn(Optional.empty());
        DocumentEntity document = DocumentEntity.builder().txHash("tx1")
                .metadataHash("hash-abc").documentId("doc-1").organisationId("org-1").build();
        when(documentRepository.findByTxHash("tx1")).thenReturn(Optional.of(document));
        when(credentialRepository.findById("EAID1"))
                .thenReturn(Optional.of(CredentialEntity.builder().prefixId("EAID1").valid(true).build()));
        when(payloadSaidFactory.expectedPayloadSaid("hash-abc", "EAID1")).thenReturn("wallet-payload-said");

        IdentityEventEntity identityEntity = IdentityEventEntity.builder()
                .txHash("tx1").sequenceNumber("0").dataHash("wallet-payload-said").identifier("EAID1")
                .type("ATTEST").build();

        keriService.verifyIdentityTx(identityEntity);

        assertTrue(document.isIdentityVerified());
        assertEquals("EAID1", document.getIdentifier());
    }

    @Test
    void verifyIdentityTxLeavesADocumentUnverifiedWhenNeitherContractMatches() {
        KeriService keriService = service(Optional.of(signifyClient), true);
        when(reportRepository.findByTxHash("tx1")).thenReturn(Optional.empty());
        DocumentEntity document = DocumentEntity.builder().txHash("tx1")
                .metadataHash("hash-abc").documentId("doc-1").organisationId("org-1").build();
        when(documentRepository.findByTxHash("tx1")).thenReturn(Optional.of(document));
        when(payloadSaidFactory.expectedPayloadSaid("hash-abc", "EAID1")).thenReturn("some-other-said");

        IdentityEventEntity identityEntity = IdentityEventEntity.builder()
                .txHash("tx1").sequenceNumber("0").dataHash("unrelated-hash").identifier("EAID1")
                .type("ATTEST").build();

        keriService.verifyIdentityTx(identityEntity);

        assertFalse(document.isIdentityVerified());
        verify(documentRepository, never()).save(document);
    }

    @Test
    void verifyIdentityTxGateFailsAndDoesNotVerifyWhenCredentialIsMissing() {
        Coring.KeyEvents keyEvents = mock(Coring.KeyEvents.class);
        when(signifyClient.keyEvents()).thenReturn(keyEvents);
        mockKeyEventsGet(keyEvents, "EAID1", kelAnchoring("hash-abc"));

        KeriService keriService = service(Optional.of(signifyClient), true);
        ReportEntity report = ReportEntity.builder().id(1L).txHash("tx1")
                .metadataHash("hash-abc").organisationId("org-1").build();
        when(reportRepository.findByTxHash("tx1")).thenReturn(Optional.of(report));
        when(credentialRepository.findById("EAID1")).thenReturn(Optional.empty());

        IdentityEventEntity identityEntity = IdentityEventEntity.builder()
                .txHash("tx1").sequenceNumber("0").dataHash("hash-abc").identifier("EAID1")
                .type("ATTEST").build();

        keriService.verifyIdentityTx(identityEntity);

        assertFalse(report.isIdentityVerified());
        assertNull(report.getIdentifier());
        // The hash still matched, so the (unverified) row is still persisted.
        verify(reportRepository).save(report);
    }

    @Test
    void verifyIdentityTxGateFailsAndDoesNotVerifyWhenCredentialIsInvalid() {
        Coring.KeyEvents keyEvents = mock(Coring.KeyEvents.class);
        when(signifyClient.keyEvents()).thenReturn(keyEvents);
        mockKeyEventsGet(keyEvents, "EAID1", kelAnchoring("hash-abc"));

        KeriService keriService = service(Optional.of(signifyClient), true);
        ReportEntity report = ReportEntity.builder().id(1L).txHash("tx1")
                .metadataHash("hash-abc").organisationId("org-1").build();
        when(reportRepository.findByTxHash("tx1")).thenReturn(Optional.of(report));
        when(credentialRepository.findById("EAID1"))
                .thenReturn(Optional.of(CredentialEntity.builder().prefixId("EAID1").valid(false).build()));

        IdentityEventEntity identityEntity = IdentityEventEntity.builder()
                .txHash("tx1").sequenceNumber("0").dataHash("hash-abc").identifier("EAID1")
                .type("ATTEST").build();

        keriService.verifyIdentityTx(identityEntity);

        assertFalse(report.isIdentityVerified());
        verify(reportRepository).save(report);
    }

    // ------------------------------------------------------------------
    // readPresentedCredential (card-attestation ceremony — deliberately unverified)
    // ------------------------------------------------------------------

    private static final String WALLET_AID = "EWALLET1";

    /** A minimal ACDC-shaped event: no {@code t}, and the {@code s}/{@code a}/{@code i} keys {@code
     *  isAcdc} requires. {@code a.i} is the issuee the leaf is located by. */
    private static Map<String, Object> acdc(String said, String schemaSaid, String issuerAid, String issueeAid) {
        return Map.of("d", said, "s", schemaSaid, "i", issuerAid, "a", Map.of("i", issueeAid));
    }

    /** An ACDC carrying schema attributes beside the structural {@code a.i}, as a real credential does. */
    private static Map<String, Object> acdcWithClaims(String said, String schemaSaid, String issuerAid,
            String issueeAid, Map<String, Object> attributes) {
        Map<String, Object> a = new java.util.LinkedHashMap<>();
        a.put("i", issueeAid);
        a.put("d", "EATTRIBUTEBLOCKSAID");
        a.putAll(attributes);
        return Map.of("d", said, "s", schemaSaid, "i", issuerAid, "a", a);
    }

    private static Map<String, Object> streamEntry(Map<String, Object> event) {
        return Map.of("event", event);
    }

    @Test
    void readPresentedCredentialReadsTheIssuerAidAndSchemaAttributesForDisplay() {
        // The wizard shows a person what was handed over -- a Foundation Employee's name and role, a
        // vLEI's LEI -- instead of an opaque SAID. This is the extraction that makes that possible; it
        // is still not a verification of anything.
        KeriService keriService = service(Optional.of(signifyClient), true);

        List<Map<String, Object>> cesrData = List.of(streamEntry(acdcWithClaims("ECRED1", "ESCHEMA1", "EISSUER1",
                WALLET_AID, Map.of("firstName", "Ada", "role", "Engineer"))));

        Optional<KeriService.PresentedCredential> result =
                keriService.readPresentedCredential(WALLET_AID, cesrData, "test");

        assertTrue(result.isPresent());
        assertEquals("EISSUER1", result.get().issuerAid());
        assertEquals(Map.of("firstName", "Ada", "role", "Engineer"), result.get().claims());
    }

    @Test
    void readPresentedCredentialStripsTheStructuralKeysFromTheClaims() {
        // 'i' is the issuee (the presenting AID the caller already has) and 'd' is the attribute
        // block's own SAID. Neither is a claim the schema makes, and showing them to a person as one
        // would be noise indistinguishable from a real attribute.
        KeriService keriService = service(Optional.of(signifyClient), true);

        List<Map<String, Object>> cesrData = List.of(streamEntry(
                acdcWithClaims("ECRED1", "ESCHEMA1", "EISSUER1", WALLET_AID, Map.of("LEI", "5493001KJTIIGC8Y1R12"))));

        Map<String, Object> claims =
                keriService.readPresentedCredential(WALLET_AID, cesrData, "test").orElseThrow().claims();

        assertEquals(Map.of("LEI", "5493001KJTIIGC8Y1R12"), claims);
        assertFalse(claims.containsKey("i"));
        assertFalse(claims.containsKey("d"));
    }

    @Test
    void readPresentedCredentialReportsNoClaimsWhenTheAttributeBlockCarriesOnlyStructuralKeys() {
        KeriService keriService = service(Optional.of(signifyClient), true);

        List<Map<String, Object>> cesrData = List.of(
                streamEntry(acdc("ECRED1", "ESCHEMA1", "EISSUER1", WALLET_AID)));

        KeriService.PresentedCredential presented =
                keriService.readPresentedCredential(WALLET_AID, cesrData, "test").orElseThrow();

        assertEquals("EISSUER1", presented.issuerAid());
        assertTrue(presented.claims().isEmpty());
    }

    @Test
    void readPresentedCredentialAcceptsASchemaThatIsNotConfiguredAtAll() {
        // The old gate rejected any schema absent from keri.credential-schemas. The registry is now
        // never consulted on this path — verified below rather than merely stubbed empty.
        KeriService keriService = service(Optional.of(signifyClient), true);

        List<Map<String, Object>> cesrData = List.of(
                streamEntry(acdc("ECRED1", "EUNCONFIGURED_SCHEMA", "ESELFISSUED", WALLET_AID)));

        Optional<KeriService.PresentedCredential> result =
                keriService.readPresentedCredential(WALLET_AID, cesrData, "test");

        assertTrue(result.isPresent());
        assertEquals("ECRED1", result.get().credentialSaid());
        assertEquals("EUNCONFIGURED_SCHEMA", result.get().schemaSaid());
        verifyNoInteractions(credentialSchemaRegistry);
    }

    @Test
    void readPresentedCredentialAcceptsARevokedCredential() {
        KeriService keriService = service(Optional.of(signifyClient), true);

        List<Map<String, Object>> cesrData = List.of(
                streamEntry(acdc("ECRED1", "ESCHEMA1", "EISSUER1", WALLET_AID)),
                // A terminal TEL revocation for that very credential — previously a hard reject.
                streamEntry(Map.of("t", "rev", "i", "ECRED1")));

        Optional<KeriService.PresentedCredential> result =
                keriService.readPresentedCredential(WALLET_AID, cesrData, "test");

        assertTrue(result.isPresent());
        assertEquals("ECRED1", result.get().credentialSaid());
    }

    @Test
    void readPresentedCredentialDoesNotVerifyRegistryEventsAgainstTheAgent() {
        KeriService keriService = service(Optional.of(signifyClient), true);

        List<Map<String, Object>> cesrData = List.of(
                Map.of("event", Map.of("t", "vcp", "i", "EREGISTRY1"), "atc", "-VA0-registry-attachment"),
                streamEntry(acdc("ECRED1", "ESCHEMA1", "EISSUER1", WALLET_AID)));

        Optional<KeriService.PresentedCredential> result =
                keriService.readPresentedCredential(WALLET_AID, cesrData, "test");

        assertTrue(result.isPresent());
        // registries().verify(...) would have gone through the signify client; nothing on this path
        // may touch it any more.
        verifyNoInteractions(signifyClient);
    }

    @Test
    void readPresentedCredentialAcceptsTheFirstOfSeveralCredentialsForTheSameIssueeAndSchema() {
        // Previously rejected as ambiguous. With no trust decision being made, a second credential
        // is not an ambiguity anything acts on — the first chain-order match is simply recorded.
        KeriService keriService = service(Optional.of(signifyClient), true);

        List<Map<String, Object>> cesrData = List.of(
                streamEntry(acdc("ECRED1", "ESCHEMA1", "EISSUER1", WALLET_AID)),
                streamEntry(acdc("ECRED2", "ESCHEMA1", "EISSUER2", WALLET_AID)));

        Optional<KeriService.PresentedCredential> result =
                keriService.readPresentedCredential(WALLET_AID, cesrData, "test");

        assertTrue(result.isPresent());
        assertEquals("ECRED1", result.get().credentialSaid());
    }

    @Test
    void readPresentedCredentialReturnsEmptyWhenNothingIsIssuedToThePresentingAid() {
        // The one surviving failure mode: nothing to record, so the caller must fail the step rather
        // than invent a SAID.
        KeriService keriService = service(Optional.of(signifyClient), true);

        List<Map<String, Object>> cesrData = List.of(
                streamEntry(acdc("ECRED1", "ESCHEMA1", "EISSUER1", "ESOMEONE_ELSE")));

        assertTrue(keriService.readPresentedCredential(WALLET_AID, cesrData, "test").isEmpty());
    }

    @Test
    void readPresentedCredentialReturnsEmptyWhenTheChainCarriesNoAcdcAtAll() {
        KeriService keriService = service(Optional.of(signifyClient), true);

        List<Map<String, Object>> cesrData = List.of(streamEntry(Map.of("t", "icp", "i", "EAID1")));

        assertTrue(keriService.readPresentedCredential(WALLET_AID, cesrData, "test").isEmpty());
    }

    @Test
    void readPresentedCredentialReturnsEmptyWhenNoPresentingAidIsGiven() {
        KeriService keriService = service(Optional.of(signifyClient), true);

        List<Map<String, Object>> cesrData = List.of(
                streamEntry(acdc("ECRED1", "ESCHEMA1", "EISSUER1", WALLET_AID)));

        assertTrue(keriService.readPresentedCredential(null, cesrData, "test").isEmpty());
    }

    /** {@code Coring.KeyEvents#get} is declared {@code throws Exception}, which forces the mocked
     *  stub setup into a checked-exception-safe helper. */
    private static void mockKeyEventsGet(Coring.KeyEvents keyEvents, String identifier,
            List<KeyEventRecord> result) {
        try {
            when(keyEvents.get(identifier)).thenReturn(result);
        } catch (Exception e) {
            throw new RuntimeException(e);
        }
    }
}
