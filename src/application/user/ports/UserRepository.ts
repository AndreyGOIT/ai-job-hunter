import type { User } from "../../../domain/user/entities/User";
import type { UserId } from "../../../domain/user/value-objects/UserId";

export interface UserRepository {
  save(user: User): Promise<void>;

  findById(userId: UserId): Promise<User | null>;
}
