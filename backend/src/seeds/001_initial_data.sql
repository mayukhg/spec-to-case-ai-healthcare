-- Initial seed data for Spec-to-Case AI

-- Insert default organization
INSERT INTO organizations (id, name, domain, settings) VALUES 
('550e8400-e29b-41d4-a716-446655440000', 'Default Organization', 'default.org', '{
  "complianceStandards": ["FDA_21_CFR_820", "IEC_62304", "ISO_13485"],
  "defaultIntegrations": [],
  "dataRetentionDays": 2555,
  "allowDataExport": true
}');

-- Insert default admin user (password: admin123)
INSERT INTO users (id, email, name, password_hash, role, organization_id) VALUES 
('550e8400-e29b-41d4-a716-446655440001', 'admin@spec-to-case-ai.com', 'System Administrator', '$2b$10$rQZ8K9vX2mN3pL4qR5sT6uV7wX8yZ9aB0cD1eF2gH3iJ4kL5mN6oP7qR8sT9uV', 'admin', '550e8400-e29b-41d4-a716-446655440000');

-- Insert compliance rules
INSERT INTO compliance_rules (id, standard, rule_id, title, description, severity, category, applicable_to, validation_logic) VALUES 
('550e8400-e29b-41d4-a716-446655440002', 'FDA_21_CFR_820', '820.30', 'Design Controls', 'Design controls must be established and maintained for each device type', 'critical', 'Design Controls', '["functional", "compliance"]', '{"type": "presence", "field": "design_controls", "required": true}'),
('550e8400-e29b-41d4-a716-446655440003', 'IEC_62304', '5.1.1', 'Software Safety Classification', 'Software must be classified according to safety risk', 'critical', 'Safety Classification', '["functional", "compliance"]', '{"type": "enum", "field": "safety_class", "values": ["A", "B", "C"]}'),
('550e8400-e29b-41d4-a716-446655440004', 'ISO_13485', '7.3.1', 'Design and Development Planning', 'Design and development activities must be planned', 'high', 'Design Planning', '["functional", "compliance"]', '{"type": "presence", "field": "design_plan", "required": true}'),
('550e8400-e29b-41d4-a716-446655440005', 'ISO_27001', 'A.9.1', 'Access Control Policy', 'Access control policies must be defined and implemented', 'high', 'Security', '["security"]', '{"type": "presence", "field": "access_control", "required": true}'),
('550e8400-e29b-41d4-a716-446655440006', 'GDPR', 'Art.25', 'Data Protection by Design', 'Data protection must be built into systems by design', 'high', 'Data Protection', '["security", "compliance"]', '{"type": "presence", "field": "privacy_by_design", "required": true}');

-- Insert sample integration configurations
INSERT INTO integration_configs (id, type, name, settings, organization_id) VALUES 
('550e8400-e29b-41d4-a716-446655440007', 'jira', 'Jira Integration', '{
  "projectKey": "TEST",
  "issueType": "Test",
  "customFields": {}
}', '550e8400-e29b-41d4-a716-446655440000'),
('550e8400-e29b-41d4-a716-446655440008', 'azure_devops', 'Azure DevOps Integration', '{
  "project": "TestProject",
  "workItemType": "Test Case",
  "areaPath": "TestProject\\Test Cases",
  "iterationPath": "TestProject\\Sprint 1"
}', '550e8400-e29b-41d4-a716-446655440000'),
('550e8400-e29b-41d4-a716-446655440009', 'polarion', 'Polarion Integration', '{
  "projectId": "TEST_PROJECT",
  "testCaseType": "Manual Test Case"
}', '550e8400-e29b-41d4-a716-446655440000');

-- Insert sample analytics metrics
INSERT INTO analytics_metrics (organization_id, period, test_cases_generated, time_saved, compliance_score, active_projects, average_processing_time, error_rate, user_engagement, compliance_breakdown) VALUES 
('550e8400-e29b-41d4-a716-446655440000', 'monthly', 2847, 847.5, 98.5, 12, 3.2, 1.2, '{
  "activeUsers": 45,
  "totalSessions": 234,
  "averageSessionDuration": 25.5,
  "documentsUploaded": 156,
  "testCasesGenerated": 2847
}', '{
  "FDA_21_CFR_820": 94,
  "IEC_62304": 98,
  "ISO_13485": 91,
  "ISO_9001": 97,
  "ISO_27001": 96,
  "GDPR": 100,
  "HIPAA": 89
}');
