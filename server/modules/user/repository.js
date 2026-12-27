import User from "../../models/User.js";

export const PUBLIC_USER_PROJECTION =
  "-password -security -dashboardSummary -oauth.github.accessToken -__v";

class UserRepository {
  static async findById(id) {
    return await User.findById(id).select(PUBLIC_USER_PROJECTION);
  }

  static async findByIdForDeletion(id, session = null) {
    const query = User.findById(id).select("_id email");
    if (session && typeof query.session === "function") {
      query.session(session);
    }
    return await query;
  }

  static async updateProfile(id, updateData) {
    return await User.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    ).select(PUBLIC_USER_PROJECTION);
  }

  static async deleteUser(id, session = null) {
    const options = session ? { session } : {};
    return await User.findByIdAndDelete(id, options);
  }
}

export default UserRepository;
