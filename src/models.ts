export interface Episode {
  id: string;
  title: string;
  description?: string;
  filename: string;
  duration?: number;
  publishedAt: string;
}

export interface Subscription {
  email: string;
  subscribedAt: string;
}

export interface Analytics {
  [episodeId: string]: {
    plays: number;
    lastPlayed?: string;
  };
}
