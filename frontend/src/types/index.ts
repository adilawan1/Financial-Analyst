export type Role = "user" | "assistant";

export interface ChartSeries {
  name: string;
  data: number[];
}

export interface ChartData {
  labels: string[];
  series: ChartSeries[];
}

export interface Message {
  id: string;
  role: Role;
  content: string;
  timestamp: Date;
  pdfId?: string;
  chartData?: ChartData;
}

export type LoadingStage =
  | "idle"
  | "uploading"
  | "processing"
  | "analyzing"
  | "generating_pdf"
  | "error";

export interface AttachedFile {
  file: File;
  previewName: string;
  sizeLabel: string;
}

export interface ChatPayload {
  message: string;
  files: File[];
  history: Array<{ role: Role; content: string }>;
  iterationCount: number;
}

export interface ChatResponse {
  response: string;
  pdf_id?: string;
  chart_data?: ChartData;
}
