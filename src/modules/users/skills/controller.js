import { getAllSkills, getSkillsCount, searchSkillsByName } from './services.js';
import { apiError } from '../../../utils/index.js';

/**
 * Get all skills
 * Supports pagination, sorting, and optional search
 */
export const getSkills = async (req, res, next) => {
    try {
        // Parse query parameters for pagination and filtering
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 50;
        const skip = (page - 1) * limit;
        const sortField = req.query.sortField || 'name';
        const sortOrder = req.query.sortOrder === 'desc' ? -1 : 1;
        const searchTerm = req.query.search;

        // Prepare options for service call
        const options = {
            skip,
            limit,
            sort: { [sortField]: sortOrder }
        };

        // Use different service methods based on whether there's a search term
        let skills;
        let totalSkills;

        if (searchTerm) {
            // Search by name if search term is provided
            skills = await searchSkillsByName(searchTerm, limit);
            totalSkills = skills.length; // For search, we use the actual number of results
        } else {
            // Fetch all skills with pagination
            [skills, totalSkills] = await Promise.all([
                getAllSkills(options),
                getSkillsCount()
            ]);
        }

        // Calculate pagination data
        const totalPages = Math.ceil(totalSkills / limit);

        // Return response
        return res.status(200).json({
            isSuccess: true,
            message: 'Skills retrieved successfully',
            data: skills,
            pagination: {
                totalSkills,
                totalPages,
                currentPage: page,
                limit
            }
        });
    } catch (error) {
        console.error('Error in getSkills controller:', error);
        return next(apiError.internal(error.message, 'getSkills'));
    }
};

/**
 * Get skills with minimal data (useful for dropdowns and selects)
 */
export const getSkillsLookup = async (req, res, next) => {
    try {
        // Fetch all skills but only return id and name
        const skills = await getAllSkills({
            limit: 500, // Higher limit for lookups
            select: 'name' // Only select the name field
        });

        // Transform data to a simpler format for frontend dropdowns
        const lookupData = skills.map(skill => ({
            id: skill._id,
            name: skill.name
        }));

        return res.status(200).json({
            isSuccess: true,
            message: 'Skills lookup data retrieved',
            data: lookupData
        });
    } catch (error) {
        console.error('Error in getSkillsLookup controller:', error);
        return next(apiError.internal(error.message, 'getSkillsLookup'));
    }
};

export default {
    getSkills,
    getSkillsLookup
};
