export interface User {
  id: number;
  username: string;
  password: string;
  displayName: string;
  avatar?: string;
}

export const DEFAULT_USERS: User[] = [
  { id: 1, username: 'hanhtran', password: '123qwe', displayName: 'Vợ', avatar: 'assets/avatars/wife.png' },
  { id: 2, username: 'tanle', password: '123qwe', displayName: 'Chồng', avatar: 'assets/avatars/husband.png' }
];
