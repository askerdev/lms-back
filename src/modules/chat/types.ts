import { User } from '../users/user.entity';

export type TRoom = {
  id?: string;
  name: string;
  student: User;
  curator: User;
  createdAt?: Date;
  updatedAt?: Date;
};
