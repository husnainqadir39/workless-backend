import Referral from "./model.js";

/**
 * Get all referrals from the database
 *
 * @param {Object} options - Query options
 * @param {Number} options.limit - Maximum number of results to return
 * @param {Number} options.skip - Number of records to skip (for pagination)
 * @param {Object} options.sort - Sorting criteria
 * @returns {Promise<Array>} Array of referral documents
 */
export const getAllReferrals = async (options = {}) => {
  try {
    const { limit = 100, skip = 0, sort = { name: 1 } } = options;

    const query = Referral.find().sort(sort).skip(skip).limit(limit).lean();

    return await query;
  } catch (error) {
    console.error("Error fetching referrals:", error);
    throw error;
  }
};

/**
 * Get total count of referrals
 *
 * @returns {Promise<Number>} Total count of referrals
 */
export const getReferralsCount = async () => {
  try {
    return await Referral.countDocuments();
  } catch (error) {
    console.error("Error counting referrals:", error);
    throw error;
  }
};

/**
 * Get referral by ID
 *
 * @param {String} id - Referral ID
 * @returns {Promise<Object>} Referral document
 */
export const getReferralById = async (id) => {
  try {
    return await Referral.findById(id).lean();
  } catch (error) {
    console.error(`Error fetching referral with ID ${id}:`, error);
    throw error;
  }
};

/**
 * Search referrals by name, slug, or description
 *
 * @param {String} searchTerm - Search term
 * @param {Number} limit - Maximum number of results
 * @returns {Promise<Array>} Array of matching referrals
 */
export const searchReferrals = async (searchTerm, limit = 10) => {
  try {
    return await Referral.find({
      $or: [
        { name: { $regex: searchTerm, $options: "i" } },
        { slug: { $regex: searchTerm, $options: "i" } },
        { description: { $regex: searchTerm, $options: "i" } },
      ],
    })
      .limit(limit)
      .sort({ name: 1 })
      .lean();
  } catch (error) {
    console.error(
      `Error searching referrals with term "${searchTerm}":`,
      error
    );
    throw error;
  }
};

/**
 * Get referrals by a specific condition
 *
 * @param {Object} condition - MongoDB filter object
 * @param {Object} options - Query options
 * @param {Number} options.limit - Maximum number of results to return
 * @param {Number} options.skip - Number of records to skip (for pagination)
 * @param {Object} options.sort - Sorting criteria
 * @returns {Promise<Array>} Array of matching referral documents
 */
export const getReferralByCondition = async (condition, options = {}) => {
  try {
    const { sort = { name: 1 } } = options;

    return await Referral.findOne(condition).sort(sort).lean();
  } catch (error) {
    console.error("Error fetching referral by condition:", error);
    throw error;
  }
};
