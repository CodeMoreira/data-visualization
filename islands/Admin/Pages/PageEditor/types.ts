export interface Chart {
  id: string;
  dataSourceId: string;
  script: string;
  chartType: string;
  position: { x: number; y: number };
  size: { width: number; height: number };
}

export interface TextBlock {
  id: string;
  content: string;
  position: { x: number; y: number };
  size: { width: number; height: number };
}

export interface PageContent {
  charts: Chart[];
  textBlocks: TextBlock[];
  alignedBoxes: unknown[];
}
