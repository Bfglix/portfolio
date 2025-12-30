export interface KnowledgeItem {
    id?: string;
    url?: string;
    title?: string;
    text?: string;
    [key: string]: unknown;
}

export interface KnowledgeBlock {
    selected_item_json: KnowledgeItem;
    source_url?: string;
    source_url_extracted_text?: string;
}
