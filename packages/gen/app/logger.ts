import { log as clack } from "@clack/prompts";

export interface LoggingService {
  error: (message: string) => void;
  info: (message: string) => void;
  success: (message: string) => void;
}

export const log: LoggingService = {
  error: (message) => clack.error(message),
  info: (message) => clack.info(message),
  success: (message) => clack.success(message),
};
