export {};

declare global {
  interface Navigator {
    share?: (data: ShareData) => Promise<void>;
    canShare?: (data?: ShareData) => boolean;
  }

  interface ShareData {
    title?: string;
    text?: string;
    url?: string;
    files?: File[];
  }
}
