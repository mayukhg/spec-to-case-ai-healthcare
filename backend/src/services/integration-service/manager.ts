import { IntegrationType, IntegrationConfig, TestCase, SyncStatus } from '../../types';
import { config } from '../../config';
import { logger } from '../../utils/logger';
import { JiraIntegration } from './jira';
import { AzureDevOpsIntegration } from './azure-devops';
import { PolarionIntegration } from './polarion';

export class IntegrationManager {
  private integrations: Map<IntegrationType, any> = new Map();

  constructor() {
    this.initializeIntegrations();
  }

  private initializeIntegrations(): void {
    // Initialize Jira integration
    if (config.integrations.jira?.apiUrl && config.integrations.jira?.username && config.integrations.jira?.apiToken) {
      this.integrations.set(IntegrationType.JIRA, new JiraIntegration(config.integrations.jira));
    }

    // Initialize Azure DevOps integration
    if (config.integrations.azureDevOps?.url && config.integrations.azureDevOps?.token) {
      this.integrations.set(IntegrationType.AZURE_DEVOPS, new AzureDevOpsIntegration(config.integrations.azureDevOps));
    }

    // Initialize Polarion integration
    if (config.integrations.polarion?.url && config.integrations.polarion?.username && config.integrations.polarion?.password) {
      this.integrations.set(IntegrationType.POLARION, new PolarionIntegration(config.integrations.polarion));
    }
  }

  async syncTestCase(testCase: TestCase, integrationType: IntegrationType, config: IntegrationConfig): Promise<string> {
    try {
      const integration = this.integrations.get(integrationType);
      if (!integration) {
        throw new Error(`Integration ${integrationType} not available`);
      }

      logger.info(`Syncing test case ${testCase.id} to ${integrationType}`);

      const externalId = await integration.createTestCase(testCase, config.settings);
      
      logger.info(`Test case ${testCase.id} synced to ${integrationType} with ID ${externalId}`);
      return externalId;

    } catch (error) {
      logger.error(`Error syncing test case ${testCase.id} to ${integrationType}:`, error);
      throw error;
    }
  }

  async updateTestCase(testCase: TestCase, integrationType: IntegrationType, config: IntegrationConfig, externalId: string): Promise<void> {
    try {
      const integration = this.integrations.get(integrationType);
      if (!integration) {
        throw new Error(`Integration ${integrationType} not available`);
      }

      logger.info(`Updating test case ${testCase.id} in ${integrationType}`);

      await integration.updateTestCase(testCase, config.settings, externalId);
      
      logger.info(`Test case ${testCase.id} updated in ${integrationType}`);

    } catch (error) {
      logger.error(`Error updating test case ${testCase.id} in ${integrationType}:`, error);
      throw error;
    }
  }

  async deleteTestCase(integrationType: IntegrationType, config: IntegrationConfig, externalId: string): Promise<void> {
    try {
      const integration = this.integrations.get(integrationType);
      if (!integration) {
        throw new Error(`Integration ${integrationType} not available`);
      }

      logger.info(`Deleting test case ${externalId} from ${integrationType}`);

      await integration.deleteTestCase(config.settings, externalId);
      
      logger.info(`Test case ${externalId} deleted from ${integrationType}`);

    } catch (error) {
      logger.error(`Error deleting test case ${externalId} from ${integrationType}:`, error);
      throw error;
    }
  }

  async testConnection(integrationType: IntegrationType, config: IntegrationConfig): Promise<boolean> {
    try {
      const integration = this.integrations.get(integrationType);
      if (!integration) {
        throw new Error(`Integration ${integrationType} not available`);
      }

      return await integration.testConnection(config.settings);

    } catch (error) {
      logger.error(`Error testing connection for ${integrationType}:`, error);
      return false;
    }
  }

  getAvailableIntegrations(): IntegrationType[] {
    return Array.from(this.integrations.keys());
  }

  isIntegrationAvailable(integrationType: IntegrationType): boolean {
    return this.integrations.has(integrationType);
  }
}
