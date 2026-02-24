import Skill from './model.js';
import { apiError } from '../../../utils/index.js';

/**
 * Get all skills from the database
 * 
 * @param {Object} options - Query options
 * @param {Number} options.limit - Maximum number of results to return
 * @param {Number} options.skip - Number of records to skip (for pagination)
 * @param {Object} options.sort - Sorting criteria
 * @returns {Promise<Array>} Array of skill documents
 */
export const getAllSkills = async (options = {}) => {
    try {
        const {
            limit = 100,
            skip = 0,
            sort = { name: 1 } // Sort alphabetically by default
        } = options;

        const query = Skill.find()
            .sort(sort)
            .skip(skip)
            .limit(limit)
            .lean(); // Convert to plain JavaScript objects for better performance

        return await query;
    } catch (error) {
        console.error('Error fetching skills:', error);
        throw error;
    }
};

/**
 * Get total count of skills
 * 
 * @returns {Promise<Number>} Total count of skills
 */
export const getSkillsCount = async () => {
    try {
        return await Skill.countDocuments();
    } catch (error) {
        console.error('Error counting skills:', error);
        throw error;
    }
};

/**
 * Get skill by ID
 * 
 * @param {String} id - Skill ID
 * @returns {Promise<Object>} Skill document
 */
export const getSkillById = async (id) => {
    try {
        return await Skill.findById(id).lean();
    } catch (error) {
        console.error(`Error fetching skill with ID ${id}:`, error);
        throw error;
    }
};

/**
 * Search skills by name (partial match)
 * 
 * @param {String} searchTerm - Search term
 * @param {Number} limit - Maximum number of results
 * @returns {Promise<Array>} Array of matching skills
 */
export const searchSkillsByName = async (searchTerm, limit = 10) => {
    try {
        return await Skill.find({
            name: { $regex: searchTerm, $options: 'i' }
        })
            .limit(limit)
            .sort({ name: 1 })
            .lean();
    } catch (error) {
        console.error(`Error searching skills with term "${searchTerm}":`, error);
        throw error;
    }
};
