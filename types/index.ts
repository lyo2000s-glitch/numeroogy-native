export interface Profile {
  id: string;
  full_name: string;
  dob: string;
  life_path: number;
  expression: number;
  soul_urge: number;
  created_at: string;
}

export interface Friend {
  id: string;
  user_id: string;
  name: string;
  dob: string;
  life_path: number;
  compatibility_score: number;
  created_at: string;
}

export interface ConnectionRow {
  id: string;
  requester_id: string;
  recipient_id: string;
  status: 'pending' | 'accepted';
  created_at: string;
}

export interface ConnectedFriend {
  connectionId: string;
  friendId: string;
  full_name: string;
  dob: string;
  life_path: number;
  compatibility_score: number;
}

export interface IncomingRequest {
  connectionId: string;
  requesterId: string;
  full_name: string;
}

export interface InsightComment {
  id: string;
  post_user_id: string;
  post_date: string;
  commenter_id: string;
  body: string;
  parent_id: string | null;
  created_at: string;
  author_name?: string;
  replies?: InsightComment[];
}

export interface InsightReaction {
  id: string;
  post_user_id: string;
  post_date: string;
  reactor_id: string;
  emoji: string;
  created_at: string;
}
