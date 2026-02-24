import { UserModel } from './model.js'
import { apiError } from '../../utils/index.js'
import { MESSEGES } from '../../constants/index.js'
import mongoose from 'mongoose'
import { PROJECT_STATE, PROJECT_STATUS } from '../../constants/index.js'

/**
 * Get a user by specified conditions
 * @param {Object} condition - Query conditions
 * @param {String} removeFields - Fields to exclude
 * @returns {Promise<Object>} User document
 */
export const getUserByConditions = async (condition, removeFields = '') => {
  return await UserModel.findOne({ ...condition }).select(removeFields)
}


export const getAllUserByConditions = async (condition, removeFields = '') => {
  return await UserModel.find({ ...condition }).select(removeFields)
}

/**
 * Update a user by condition
 * @param {Object} condition - Query conditions
 * @param {Object} data - Data to update
 * @returns {Promise<Object>} Updated user
 */
export const updateUserByCondition = async (condition, data) => {
  return await UserModel.findOneAndUpdate({ ...condition }, data, { new: true })
}

/**
 * Create a new user
 * @param {Object} data - User data
 * @param {Function} next - Express next function
 * @returns {Promise<Object>} Created user
 */
export const createUser = async (data, next) => {
  try {
    const existingUser = await getUserByConditions({ email: data.email })

    if (existingUser) {
      throw next(apiError.badRequest(MESSEGES.USER_ALREADY_EXIST_MESSAGE, 'signup'))
    }
    return await UserModel.create(data)
  } catch (error) {
    if (error?.code === 11000) { // Duplicate key error
      throw next(apiError.badRequest(MESSEGES.USER_ALREADY_EXIST_MESSAGE, 'signup'))
    }
    throw next(apiError.internal(error.message, 'createUser'))
  }
}

/**
 * Update user by ID
 * @param {Object} data - Contains userId and update data
 * @param {Function} next - Express next function
 * @returns {Promise<Object>} Updated user
 */
export const updateUser = async (data, next) => {
  try {
    const { userId, ...updateData } = data

    // Use findOneAndUpdate with proper options
    return await UserModel.findOneAndUpdate(
      { _id: userId },
      updateData,
      {
        new: true, // Return the updated document
        runValidators: true // Run model validations
      }
    )
  } catch (error) {
    throw next(apiError.internal(error.message, 'updateUser'))
  }
}

/**
 * Count users by condition
 * @param {Object} condition - Query conditions
 * @returns {Promise<Number>} Count of matching users
 */
export const countUsersByCondition = async (condition) => {
  return await UserModel.countDocuments(condition)
}

/**
 * Get user statistics based on account type using MongoDB aggregation
 * @param {String} User - User
 * @returns {Promise<Object>} User statistics
 */
export const getUserStatistics = async (user) => {
  try {
    const ProjectModel = mongoose.model('Project');


    if (!user) {
      throw new Error('User not found');
    }

    if (user.accountType === 'contractor') {
      // For contractors: use aggregation to get project statistics
      const stats = await ProjectModel.aggregate([
        {
          $match: {
            hired_contractors: mongoose.Types.ObjectId.isValid(user._id) ? new mongoose.Types.ObjectId(user._id) : user._id
          }
        },
        {
          $facet: {
            totalProjects: [{ $count: 'count' }],
            completedProjects: [
              { $match: { state: PROJECT_STATE.COMPLETED } },
              { $count: 'count' }
            ],
            activeProjects: [
              { $match: { state: PROJECT_STATE.IN_PROGRESS } },
              { $count: 'count' }
            ],
            uniqueClients: [
              { $group: { _id: '$ownerId' } },
              { $count: 'count' }
            ]
          }
        },
        {
          $project: {
            totalProjects: { $ifNull: [{ $arrayElemAt: ['$totalProjects.count', 0] }, 0] },
            completedProjects: { $ifNull: [{ $arrayElemAt: ['$completedProjects.count', 0] }, 0] },
            activeProjects: { $ifNull: [{ $arrayElemAt: ['$activeProjects.count', 0] }, 0] },
            totalClients: { $ifNull: [{ $arrayElemAt: ['$uniqueClients.count', 0] }, 0] }
          }
        }
      ]);

      return stats[0] || {
        totalProjects: 0,
        completedProjects: 0,
        activeProjects: 0,
        totalClients: 0
      };
    } else if (user.accountType === 'client') {
      const stats = await ProjectModel.aggregate([
        {
          $match: {
            ownerId: mongoose.Types.ObjectId.isValid(user._id) ? new mongoose.Types.ObjectId(user._id) : user._id
          }
        },
        {
          $facet: {
            totalPostedProjects: [
              { $match: { status: { $ne: PROJECT_STATUS.ARCHIVED } } },
              { $count: 'count' }
            ],
            publishedProjects: [
              { $match: { status: PROJECT_STATUS.PUBLISHED } },
              { $count: 'count' }
            ],
            projectsWithHires: [
              {
                $match: {
                  $expr: {
                    $gt: [{ $size: { $ifNull: ['$hired_contractors', []] } }, 0]
                  }
                }
              },
              { $count: 'count' }
            ],
            completedProjects: [
              { $match: { state: PROJECT_STATE.COMPLETED } },
              { $count: 'count' }
            ],
            totalProjects: [{ $count: 'count' }]
          }
        },
        {
          $project: {
            totalPostedProjects: { $ifNull: [{ $arrayElemAt: ['$totalPostedProjects.count', 0] }, 0] },
            publishedProjects: { $ifNull: [{ $arrayElemAt: ['$publishedProjects.count', 0] }, 0] },
            projectsWithHires: { $ifNull: [{ $arrayElemAt: ['$projectsWithHires.count', 0] }, 0] },
            completedProjects: { $ifNull: [{ $arrayElemAt: ['$completedProjects.count', 0] }, 0] },
            totalProjects: { $ifNull: [{ $arrayElemAt: ['$totalProjects.count', 0] }, 0] }
          }
        },
        {
          $project: {
            totalPostedProjects: 1,
            hireRate: {
              $cond: [
                { $gt: ['$publishedProjects', 0] },
                { $multiply: [{ $divide: ['$projectsWithHires', '$publishedProjects'] }, 100] },
                0
              ]
            },
            completionRate: {
              $cond: [
                { $gt: ['$totalProjects', 0] },
                { $multiply: [{ $divide: ['$completedProjects', '$totalProjects'] }, 100] },
                0
              ]
            }
          }
        },
        {
          $project: {
            totalPostedProjects: 1,
            hireRate: { $round: ['$hireRate', 0] },
            completionRate: { $round: ['$completionRate', 0] }
          }
        }
      ]);

      return stats[0] || {
        totalPostedProjects: 0,
        hireRate: 0,
        completionRate: 0
      };
    }

    return {};
  } catch (error) {
    console.error('Error getting user statistics:', error);
    throw error;
  }
}

/**
 * Get user profile with statistics in a single operation
 * @param {String} userId - User ID
 * @param {String} removeFields - Fields to exclude
 * @returns {Promise<Object>} User profile with statistics
 */
export const getUserProfileWithStats = async (userId, removeFields = '') => {
  try {
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      throw new Error('Invalid user ID');
    }

    const user = await getUserByConditions({ _id: userId }, removeFields);

    if (!user) {
      throw new Error('User not found');
    }

    const statistics = await getUserStatistics(user);

    return {
      ...user.toObject({ getters: true }),
      statistics
    };
  } catch (error) {
    console.error('Error fetching user profile with stats:', error);
    throw error;
  }
}
