package org.cardanofoundation.reeve.indexer.config;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.Duration;
import java.util.List;
import java.util.Set;

import id.veridian.signify.app.clienting.SignifyClient;
import id.veridian.signify.app.coring.Oobis;
import id.veridian.signify.app.coring.Operations;
import id.veridian.signify.exception.OperationTimeoutException;
import id.veridian.signify.generated.keria.model.CompletedOOBIOperation;
import id.veridian.signify.generated.keria.model.FailedOOBIOperation;
import id.veridian.signify.generated.keria.model.OOBIOperation;
import id.veridian.signify.generated.keria.model.Operation;
import id.veridian.signify.generated.keria.model.OperationStatus;
import org.mockito.ArgumentCaptor;

import org.junit.jupiter.api.Test;


class KeriConfigStartupOobisTest {

    private static final String OOBI = "https://issuer.example/oobi/EOcG/agent/EFrA";
    private static final Duration TIMEOUT = Duration.ofSeconds(30);

    @Test
    @SuppressWarnings("deprecation")
    void blankConfiguredOobisAreNeverHandedToKeria() {
        KeriProperties props = new KeriProperties();
        props.setCredentialSchemas(List.of(
                new CredentialSchema("", "vLEI Legal Entity", true, List.of(""), List.of(), List.of(""))));
        props.setOobis(List.of("", OOBI));

        assertThat(KeriConfig.resolvableOobis(props)).containsExactly(OOBI);
    }

    @Test
    void startupResolvesNothingWhenEveryConfiguredOobiIsBlank() throws Exception {
        KeriProperties props = new KeriProperties();
        props.setCredentialSchemas(List.of(
                new CredentialSchema("SAID", "Foundation Employee", false, List.of(), List.of("EOcG"), List.of(""))));

        SignifyClient client = mock(SignifyClient.class);
        Oobis oobis = mock(Oobis.class);
        when(client.oobis()).thenReturn(oobis);

        KeriConfig.resolveStartupOobis(client, KeriConfig.resolvableOobis(props), TIMEOUT);

        verify(oobis, never()).resolve(any(), any());
        verify(client, never()).operations();
    }

    @Test
    void aTimedOutResolveIsBoundedAndStartupContinues() throws Exception {
        SignifyClient client = client(new CompletedOOBIOperation());
        when(client.operations().wait(any(Operation.class), any(Operations.WaitOptions.class)))
                .thenThrow(new OperationTimeoutException("resolve_" + OOBI, TIMEOUT.toMillis()));

        KeriConfig.resolveStartupOobis(client, Set.of(OOBI), TIMEOUT);

        ArgumentCaptor<Operations.WaitOptions> options = ArgumentCaptor.forClass(Operations.WaitOptions.class);
        verify(client.operations()).wait(any(Operation.class), options.capture());
        assertThat(options.getValue().getAbortSignal().getTimeout()).isEqualTo(TIMEOUT.toMillis());
    }

    @Test
    void aFailedResolveIsWarnedAboutAndStartupContinues() throws Exception {
        OOBIOperation failed = new FailedOOBIOperation()
                .error(new OperationStatus().code(500).message("resolving OOBI failed"));
        SignifyClient client = client(failed);

        KeriConfig.resolveStartupOobis(client, Set.of(OOBI), TIMEOUT);

        verify(client.operations()).wait(any(Operation.class), any(Operations.WaitOptions.class));
    }

    private static SignifyClient client(OOBIOperation resolveResult) throws Exception {
        SignifyClient client = mock(SignifyClient.class);
        Oobis oobis = mock(Oobis.class);
        Operations operations = mock(Operations.class);
        when(client.oobis()).thenReturn(oobis);
        when(client.operations()).thenReturn(operations);
        when(client.getUrl()).thenReturn("https://keria.example");
        when(oobis.resolve(eq(OOBI), any())).thenReturn(resolveResult);
        when(operations.wait(any(Operation.class), any(Operations.WaitOptions.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));
        return client;
    }
}
