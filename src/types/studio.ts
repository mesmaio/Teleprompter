export type BlockType = 'h2' | 'h3' | 'cue' | 'cue-camera' | 'p';

export interface ScriptBlock {
  type: BlockType;
  text: string;
}

export interface ScriptSection {
  id: string;
  title: string;
  blocks: ScriptBlock[];
}

export interface ParsedScript {
  title: string;
  rawText: string;
  sections: ScriptSection[];
  wordCount: number;
  estimatedDurationSeconds: number;
}

export type LayoutMode = 'pip' | 'full_face';

export interface RecordingResult {
  url: string;
  blobSizeBytes: number;
  durationSeconds: number;
}
