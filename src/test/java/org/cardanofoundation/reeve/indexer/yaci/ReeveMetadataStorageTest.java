package org.cardanofoundation.reeve.indexer.yaci;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.math.BigInteger;
import java.util.List;
import java.util.Optional;

import org.springframework.test.util.ReflectionTestUtils;

import com.bloxbean.cardano.client.metadata.cbor.CBORMetadata;
import com.bloxbean.cardano.client.util.HexUtil;
import com.bloxbean.cardano.yaci.store.metadata.domain.TxMetadataLabel;
import com.bloxbean.cardano.yaci.store.metadata.storage.impl.mapper.MetadataMapper;
import com.bloxbean.cardano.yaci.store.metadata.storage.impl.repository.TxMetadataLabelRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;
import org.mockito.ArgumentCaptor;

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

    private ReeveMetadataStorage storage;

    @BeforeEach
    void setUp() {
        when(processorRegistry.find(any())).thenReturn(Optional.empty());
        storage = new ReeveMetadataStorage(new ObjectMapper(), mock(TransactionRepository.class), reportRepository,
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

    private static TxMetadataLabel reportMetadata(String type) throws Exception {
        String body = """
                {"type": "%s", "ver": 1, "year": 2025, "period": 1, "interval": "QUARTER",
                 "subType": "BALANCE_SHEET", "org": {"id": "org-1"}, "data": {"assets": "100"}}
                """.formatted(type);
        // Only hashed into metadataHash, so it doesn't have to mirror the body.
        String cbor = HexUtil.encodeHexString(new CBORMetadata().put(new BigInteger(LABEL), "report").serialize());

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
