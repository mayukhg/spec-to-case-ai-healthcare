import { Document, DocumentMetadata, Requirement, RequirementType, Priority } from '../../types';
import { FileStorage } from './storage';
import { logger } from '../../utils/logger';
import * as pdfParse from 'pdf-parse';
import * as mammoth from 'mammoth';
import * as xml2js from 'xml2js';
import * as fs from 'fs/promises';
import * as path from 'path';

export class DocumentProcessor {
  constructor(private fileStorage: FileStorage) {}

  async processDocument(document: Document): Promise<DocumentMetadata> {
    logger.info(`Processing document: ${document.id}`);
    
    try {
      const filePath = document.uploadPath;
      const fileBuffer = await fs.readFile(filePath);
      
      let extractedText: string;
      let requirements: Requirement[] = [];
      
      switch (document.mimeType) {
        case 'application/pdf':
          extractedText = await this.extractFromPDF(fileBuffer);
          break;
        case 'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
          extractedText = await this.extractFromWord(fileBuffer);
          break;
        case 'application/xml':
        case 'text/xml':
          extractedText = await this.extractFromXML(fileBuffer);
          break;
        case 'text/markdown':
        case 'text/plain':
          extractedText = fileBuffer.toString('utf-8');
          break;
        default:
          throw new Error(`Unsupported file type: ${document.mimeType}`);
      }
      
      // Extract requirements from text
      requirements = await this.extractRequirements(extractedText);
      
      const metadata: DocumentMetadata = {
        pageCount: this.estimatePageCount(extractedText),
        wordCount: this.countWords(extractedText),
        extractedText,
        requirements,
        complianceTags: this.extractComplianceTags(extractedText),
        processingTime: Date.now(),
      };
      
      logger.info(`Document processed successfully: ${document.id}, found ${requirements.length} requirements`);
      return metadata;
      
    } catch (error) {
      logger.error(`Error processing document ${document.id}:`, error);
      throw error;
    }
  }
  
  private async extractFromPDF(buffer: Buffer): Promise<string> {
    try {
      const data = await pdfParse(buffer);
      return data.text;
    } catch (error) {
      logger.error('Error extracting PDF text:', error);
      throw new Error('Failed to extract text from PDF');
    }
  }
  
  private async extractFromWord(buffer: Buffer): Promise<string> {
    try {
      const result = await mammoth.extractRawText({ buffer });
      return result.value;
    } catch (error) {
      logger.error('Error extracting Word text:', error);
      throw new Error('Failed to extract text from Word document');
    }
  }
  
  private async extractFromXML(buffer: Buffer): Promise<string> {
    try {
      const xmlString = buffer.toString('utf-8');
      const parser = new xml2js.Parser();
      const result = await parser.parseStringPromise(xmlString);
      
      // Extract text content from XML structure
      return this.extractTextFromXMLObject(result);
    } catch (error) {
      logger.error('Error extracting XML text:', error);
      throw new Error('Failed to extract text from XML document');
    }
  }
  
  private extractTextFromXMLObject(obj: any): string {
    if (typeof obj === 'string') {
      return obj;
    }
    
    if (Array.isArray(obj)) {
      return obj.map(item => this.extractTextFromXMLObject(item)).join(' ');
    }
    
    if (typeof obj === 'object' && obj !== null) {
      return Object.values(obj).map(value => this.extractTextFromXMLObject(value)).join(' ');
    }
    
    return '';
  }
  
  private async extractRequirements(text: string): Promise<Requirement[]> {
    const requirements: Requirement[] = [];
    
    // Common requirement patterns
    const patterns = [
      /(?:REQ|REQUIREMENT|REQ-)\s*(\d+)[:\-\s]+(.+?)(?=\n(?:REQ|REQUIREMENT|REQ-|\d+\.|\n\n)|$)/gis,
      /(\d+\.\d+\.?\d*)\s+(.+?)(?=\n\d+\.\d+\.?\d*|\n\n|$)/gis,
      /(?:The system shall|The software shall|The application shall|Shall)\s+(.+?)(?=\n(?:The system shall|The software shall|The application shall|Shall|\n\n)|$)/gis,
    ];
    
    for (const pattern of patterns) {
      let match;
      while ((match = pattern.exec(text)) !== null) {
        const id = match[1] || `REQ-${requirements.length + 1}`;
        const text = match[2] || match[1];
        
        if (text.trim().length > 10) { // Minimum requirement length
          const requirement: Requirement = {
            id: `req-${id}`,
            text: text.trim(),
            type: this.classifyRequirementType(text),
            priority: this.determinePriority(text),
            category: this.categorizeRequirement(text),
            complianceStandards: this.extractComplianceStandards(text),
            children: [],
          };
          
          requirements.push(requirement);
        }
      }
    }
    
    return requirements;
  }
  
  private classifyRequirementType(text: string): RequirementType {
    const lowerText = text.toLowerCase();
    
    if (lowerText.includes('performance') || lowerText.includes('response time') || lowerText.includes('throughput')) {
      return RequirementType.PERFORMANCE;
    }
    
    if (lowerText.includes('security') || lowerText.includes('authentication') || lowerText.includes('authorization') || lowerText.includes('encryption')) {
      return RequirementType.SECURITY;
    }
    
    if (lowerText.includes('user interface') || lowerText.includes('usability') || lowerText.includes('user experience')) {
      return RequirementType.USABILITY;
    }
    
    if (lowerText.includes('compliance') || lowerText.includes('regulatory') || lowerText.includes('standard')) {
      return RequirementType.COMPLIANCE;
    }
    
    return RequirementType.FUNCTIONAL;
  }
  
  private determinePriority(text: string): Priority {
    const lowerText = text.toLowerCase();
    
    if (lowerText.includes('critical') || lowerText.includes('must') || lowerText.includes('essential')) {
      return Priority.CRITICAL;
    }
    
    if (lowerText.includes('high') || lowerText.includes('important')) {
      return Priority.HIGH;
    }
    
    if (lowerText.includes('low') || lowerText.includes('nice to have') || lowerText.includes('optional')) {
      return Priority.LOW;
    }
    
    return Priority.MEDIUM;
  }
  
  private categorizeRequirement(text: string): string {
    const lowerText = text.toLowerCase();
    
    if (lowerText.includes('data') || lowerText.includes('database') || lowerText.includes('storage')) {
      return 'Data Management';
    }
    
    if (lowerText.includes('user') || lowerText.includes('login') || lowerText.includes('authentication')) {
      return 'User Management';
    }
    
    if (lowerText.includes('report') || lowerText.includes('analytics') || lowerText.includes('dashboard')) {
      return 'Reporting';
    }
    
    if (lowerText.includes('integration') || lowerText.includes('api') || lowerText.includes('webhook')) {
      return 'Integration';
    }
    
    if (lowerText.includes('backup') || lowerText.includes('recovery') || lowerText.includes('disaster')) {
      return 'Backup & Recovery';
    }
    
    return 'General';
  }
  
  private extractComplianceStandards(text: string): string[] {
    const standards: string[] = [];
    const lowerText = text.toLowerCase();
    
    if (lowerText.includes('fda') || lowerText.includes('21 cfr part 820')) {
      standards.push('FDA_21_CFR_820');
    }
    
    if (lowerText.includes('iec 62304') || lowerText.includes('62304')) {
      standards.push('IEC_62304');
    }
    
    if (lowerText.includes('iso 13485') || lowerText.includes('13485')) {
      standards.push('ISO_13485');
    }
    
    if (lowerText.includes('iso 9001') || lowerText.includes('9001')) {
      standards.push('ISO_9001');
    }
    
    if (lowerText.includes('iso 27001') || lowerText.includes('27001')) {
      standards.push('ISO_27001');
    }
    
    if (lowerText.includes('gdpr') || lowerText.includes('general data protection')) {
      standards.push('GDPR');
    }
    
    if (lowerText.includes('hipaa') || lowerText.includes('health insurance portability')) {
      standards.push('HIPAA');
    }
    
    return standards;
  }
  
  private extractComplianceTags(text: string): string[] {
    const tags: string[] = [];
    const lowerText = text.toLowerCase();
    
    // Extract common compliance-related terms
    const complianceTerms = [
      'validation', 'verification', 'traceability', 'risk assessment',
      'change control', 'documentation', 'training', 'calibration',
      'corrective action', 'preventive action', 'management review',
      'quality assurance', 'quality control', 'audit', 'inspection'
    ];
    
    for (const term of complianceTerms) {
      if (lowerText.includes(term)) {
        tags.push(term);
      }
    }
    
    return [...new Set(tags)]; // Remove duplicates
  }
  
  private estimatePageCount(text: string): number {
    // Rough estimation: ~500 words per page
    const wordCount = this.countWords(text);
    return Math.ceil(wordCount / 500);
  }
  
  private countWords(text: string): number {
    return text.trim().split(/\s+/).filter(word => word.length > 0).length;
  }
}
