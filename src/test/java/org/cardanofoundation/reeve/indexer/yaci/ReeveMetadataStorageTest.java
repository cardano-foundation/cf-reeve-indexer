package org.cardanofoundation.reeve.indexer.yaci;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.io.InputStream;
import java.math.BigInteger;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Optional;

import org.springframework.test.util.ReflectionTestUtils;

import com.bloxbean.cardano.client.metadata.cbor.CBORMetadata;
import com.bloxbean.cardano.client.util.HexUtil;
import com.bloxbean.cardano.yaci.store.metadata.domain.TxMetadataLabel;
import com.bloxbean.cardano.yaci.store.metadata.storage.impl.mapper.MetadataMapper;
import com.bloxbean.cardano.yaci.store.metadata.storage.impl.repository.TxMetadataLabelRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.PropertyNamingStrategies;
import org.mockito.ArgumentCaptor;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;

import org.cardanofoundation.reeve.indexer.model.domain.ReportType;
import org.cardanofoundation.reeve.indexer.model.entity.ReportEntity;
import org.cardanofoundation.reeve.indexer.model.repository.CredentialRepository;
import org.cardanofoundation.reeve.indexer.model.repository.CurrencyRepository;
import org.cardanofoundation.reeve.indexer.model.repository.IdentityEventRepository;
import org.cardanofoundation.reeve.indexer.model.repository.OrganisationRepository;
import org.cardanofoundation.reeve.indexer.model.repository.ReportRepository;
import org.cardanofoundation.reeve.indexer.model.repository.TransactionRepository;
import org.cardanofoundation.reeve.indexer.processor.ReeveTypeProcessorRegistry;
import org.cardanofoundation.reeve.indexer.service.keri.KeriService;

class ReeveMetadataStorageTest {

    private static final String LABEL = "1447";

    private final ReportRepository reportRepository = mock(ReportRepository.class);
    private final ReeveTypeProcessorRegistry processorRegistry = mock(ReeveTypeProcessorRegistry.class);

    // Mirrors spring.jackson.property-naming-strategy in application.yml
    private final ObjectMapper objectMapper =
            new ObjectMapper().setPropertyNamingStrategy(PropertyNamingStrategies.SNAKE_CASE);

    private ReeveMetadataStorage storage;

    @BeforeEach
    void setUp() {
        when(processorRegistry.find(any())).thenReturn(Optional.empty());
        storage = new ReeveMetadataStorage(objectMapper, mock(TransactionRepository.class), reportRepository,
                mock(TxMetadataLabelRepository.class), mock(MetadataMapper.class), mock(OrganisationRepository.class),
                mock(CurrencyRepository.class), mock(KeriService.class), mock(IdentityEventRepository.class),
                mock(CredentialRepository.class), processorRegistry);
        ReflectionTestUtils.setField(storage, "reeveMetadataLabel", LABEL);
    }

    @ParameterizedTest
    @EnumSource(ReportType.class)
    void reportsKeepTheHeightAndTimeOfTheirBlock(ReportType type) throws Exception {
        storage.saveAll(List.of(reportMetadata(type == ReportType.V1 ? "REPORT" : "REPORT_V2")));

        ArgumentCaptor<ReportEntity> saved = ArgumentCaptor.forClass(ReportEntity.class);
        verify(reportRepository).saveAndFlush(saved.capture());
        assertEquals(type, saved.getValue().getType());
        assertEquals("tx-1", saved.getValue().getTxHash());
        assertEquals(11_234_567L, saved.getValue().getBlockHeight());
        assertEquals(1_736_899_200L, saved.getValue().getBlockTime());
    }

    @ParameterizedTest
    @EnumSource(ReportType.class)
    void attestedReportsKeepTheirMetadataSection(ReportType type) throws Exception {
        ReportEntity saved = saveReport(reportMetadata(type == ReportType.V1 ? "REPORT" : "REPORT_V2", """
                {"version": "2.0", "lei": "REEVETESTLEI00000052", "module": "REPORT",
                 "submitted_at": "2026-12-18T10:38:47Z", "set_id": "f103d8c2-15f6-4733-a846-cd538a3016c9"}
                """, anyCbor()));

        assertEquals("REEVETESTLEI00000052", saved.getOrganisationLei());
        assertEquals("REPORT", saved.getModule());
        assertEquals("2026-12-18T10:38:47Z", saved.getSubmittedAt());
        assertEquals("f103d8c2-15f6-4733-a846-cd538a3016c9", saved.getSetId());
    }

    @Test
    void olderReportsHaveNoAttestedMetadata() throws Exception {
        ReportEntity saved = saveReport(reportMetadata("REPORT", """
                {"version": "1.2", "creation_slot": 1235, "timestamp": "2026-09-02T17:30:34Z"}
                """, anyCbor()));

        assertEquals("tx-1", saved.getTxHash());
        assertNull(saved.getOrganisationLei());
        assertNull(saved.getModule());
        assertNull(saved.getSubmittedAt());
        assertNull(saved.getSetId());
    }

    /** The bytes of a real attested report, and the digest its signers' wallets were asked to anchor. */
    @Test
    void digestOfAnAttestedReportIsTheOneTheWalletsSigned() throws Exception {
        // a1 19 05a7: the label map around the report, {1447: ...}
        String cbor = "a11905a7" + resource("/metadata/attested-report-v2.cbor.hex");

        assertEquals("EGgSJLEoxXyzH9mgPSneYGr1ATsi8AHkp3L8dJDjjfox",
                saveReport(reportMetadata("REPORT", "null", cbor)).getMetadataHash());
    }

    private ReportEntity saveReport(TxMetadataLabel label) {
        storage.saveAll(List.of(label));

        ArgumentCaptor<ReportEntity> saved = ArgumentCaptor.forClass(ReportEntity.class);
        verify(reportRepository).saveAndFlush(saved.capture());
        return saved.getValue();
    }

    private static String resource(String path) throws Exception {
        try (InputStream in = ReeveMetadataStorageTest.class.getResourceAsStream(path)) {
            return new String(in.readAllBytes(), StandardCharsets.UTF_8).trim();
        }
    }

    private static TxMetadataLabel reportMetadata(String type) throws Exception {
        return reportMetadata(type, "null", anyCbor());
    }

    /** Only hashed into metadataHash, so it doesn't have to mirror the body. */
    private static String anyCbor() throws Exception {
        return HexUtil.encodeHexString(new CBORMetadata().put(new BigInteger(LABEL), "report").serialize());
    }

    private static TxMetadataLabel reportMetadata(String type, String metadataSection, String cbor) {
        String body = """
                {"type": "%s", "ver": 1, "year": 2025, "period": 1, "interval": "QUARTER",
                 "subType": "BALANCE_SHEET", "org": {"id": "org-1"}, "data": {"assets": "100"},
                 "metadata": %s}
                """.formatted(type, metadataSection);

        return TxMetadataLabel.builder()
                .txHash("tx-1")
                .label(LABEL)
                .slot(145_332_909L)
                .blockNumber(11_234_567L)
                .blockTime(1_736_899_200L)
                .body(body)
                .cbor(cbor)
                .build();
    }
}
