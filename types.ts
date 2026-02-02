
export interface FileData {
  name: string;
  base64: string;
  mimeType: string;
}

export interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}
