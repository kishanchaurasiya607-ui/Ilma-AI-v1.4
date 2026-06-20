export type ConnectionStatus = "disconnected" | "connecting" | "connected" | "error";
export type VoiceState = "idle" | "listening" | "speaking";

export interface ToolCallEvent {
  id: string;
  url: string;
  label: string;
  timestamp: Date;
  sassyMessage: string;
}
