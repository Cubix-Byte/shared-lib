export interface ChatRoomModel {
    participants: ParticipantsSchemaEntityDocument[];
    admins?: string[]; // optional as these will only exist in group chats
    superAdmin?: string; // optional as this will only exist in group chats
    name: string;
    isImageSet?: boolean;
    type: string;
    isActive?: boolean;
    lastMessageId: string;
    lastMessage: string;
    lastMessageAuthor: string;
    lastMessageTime: Date;
    createdAt: Date;
    createdBy: string;
  }
  
  export interface ParticipantsSchemaEntityDocument {
    userId: string;
    isActive?: boolean;
    username: string;
  }

  