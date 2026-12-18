package org.cardanofoundation.reeve.indexer.model.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import org.cardanofoundation.reeve.indexer.model.domain.Interval;
import org.cardanofoundation.reeve.indexer.model.domain.ReportType;

@Entity
@Table(name = "reeve_reports")
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Getter
@Setter
public class ReportEntity {
    @Id
    @GeneratedValue
    private Long id;

    private String txHash;

    private ReportType type;

    // Assuming Interval is an Enum. Use @Embedded for a separate class.
    @Enumerated(EnumType.STRING)
    private Interval interval;

    private Integer year;

    private Integer period;

    private String subType;

    // Optional: absent on reports published before this field existed
    private String accountingRegime;

    private Long ver;

    @Column(columnDefinition = "jsonb")
    @JdbcTypeCode(SqlTypes.JSON)
    private String fields;

    @Column(name = "organisation_id", nullable = false)
    private String organisationId;

    private boolean identityVerified;

    private String identifier;

    private String metadataHash;

    private Long blockTime;

    /** Height of the block holding this tx. Null on reports indexed before this column existed. */
    private Long blockHeight;

    // From the metadata section of attested reports (version 2.0). Null on older reports.
    private String organisationLei;

    private String module;

    private String submittedAt;

    private String setId;

}
