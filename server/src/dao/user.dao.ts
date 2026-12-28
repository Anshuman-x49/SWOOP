import mongoose from "mongoose";
import { db } from "../config/db.js";

/**
 * Data-access operations for the user collection managed by Better Auth.
 * Uses the MongoDB native driver for reads that do not require Better Auth APIs.
 */
export class UserDao {
  private readonly users = db.collection("user");

  /**
   * Checks whether a user exists for the supplied MongoDB object ID.
   *
   * @param id - User ID to validate.
   * @returns `true` when a matching user document exists.
   */
  async existsById(id: string) {
    const user = await this.users.findOne(
      { _id: new mongoose.Types.ObjectId(id) },
      { projection: { _id: 1 } },
    );
    return user !== null;
  }

  /**
   * Finds a public profile by an exact, normalized email address.
   *
   * @param email - Email address to look up.
   * @returns The matching name and image, or `null` when no user matches.
   */
  findByEmail(email: string) {
    return this.users.findOne(
      { email: email.trim().toLowerCase() },
      { projection: { name: 1, image: 1 } },
    );
  }
}

/** Shared user DAO instance used by server services. */
export const userDao = new UserDao();