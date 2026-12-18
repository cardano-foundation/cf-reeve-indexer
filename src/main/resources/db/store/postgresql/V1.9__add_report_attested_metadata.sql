-- Metadata section of attested reports (version 2.0). TEXT, because the values come from the chain unchecked.
ALTER TABLE reeve_reports ADD COLUMN organisation_lei TEXT;
ALTER TABLE reeve_reports ADD COLUMN module TEXT;
ALTER TABLE reeve_reports ADD COLUMN submitted_at TEXT;
ALTER TABLE reeve_reports ADD COLUMN set_id TEXT;
