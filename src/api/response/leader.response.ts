import { Role } from 'src/generated/prisma/enums';

export class LeaderResponse {
  id!: string;
  createdAt!: Date;
  updatedAt!: Date;
  name!: string;
  lastName!: string;
  scoutsName!: string;
  email!: string;
  LevelId!: string;
  role!: Role | null;
}
