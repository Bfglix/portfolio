import { KnowledgeItem } from '../entities/KnowledgeItem.js';

export interface IPaperRepository {
    getPapers(): Promise<KnowledgeItem[]>;
}
