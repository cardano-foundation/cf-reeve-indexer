package org.cardanofoundation.reeve.indexer.model.domain;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@RequiredArgsConstructor
@AllArgsConstructor
@Builder
public class Metadata {

    private String version;
    private Long creationSlot;
    private String timestamp;

    // Attested reports (version 2.0) carry these instead of creationSlot and timestamp. All of them are written by
    // the publisher, so they are only as trustworthy as the attestation over the report. Null on older versions.
    /** The organisation's LEI. Also absent on version 2.0 when the organisation had none. */
    private String lei;
    /** The module that published the record, e.g. REPORT. */
    private String module;
    /** When the record was submitted for signing, as ISO-8601 text. */
    private String submittedAt;
    /** The publishing set the record was signed in. */
    private String setId;
}
