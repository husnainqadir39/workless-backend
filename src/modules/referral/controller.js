import { getAllReferrals, getReferralsCount, searchReferrals } from './services.js';
import { apiError } from '../../../utils/index.js';

/**
 * Get all referrals
 * Supports pagination, sorting, and optional search
 */
export const getReferrals = async (req, res, next) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 50;
        const skip = (page - 1) * limit;
        const sortField = req.query.sortField || 'name';
        const sortOrder = req.query.sortOrder === 'desc' ? -1 : 1;
        const searchTerm = req.query.search;

        const options = {
            skip,
            limit,
            sort: { [sortField]: sortOrder }
        };

        let referrals;
        let totalReferrals;

        if (searchTerm) {
            referrals = await searchReferrals(searchTerm, limit);
            totalReferrals = referrals.length;
        } else {
            [referrals, totalReferrals] = await Promise.all([
                getAllReferrals(options),
                getReferralsCount()
            ]);
        }

        const totalPages = Math.ceil(totalReferrals / limit);

        return res.status(200).json({
            isSuccess: true,
            message: 'Referrals retrieved successfully',
            data: referrals,
            pagination: {
                totalReferrals,
                totalPages,
                currentPage: page,
                limit
            }
        });
    } catch (error) {
        console.error('Error in getReferrals controller:', error);
        return next(apiError.internal(error.message, 'getReferrals'));
    }
};

/**
 * Get referrals with minimal data for lookups
 */
export const getReferralsLookup = async (req, res, next) => {
    try {
        const referrals = await getAllReferrals({
            limit: 500,
            select: 'name slug'
        });

        const lookupData = referrals.map(referral => ({
            id: referral._id,
            name: referral.name,
            slug: referral.slug
        }));

        return res.status(200).json({
            isSuccess: true,
            message: 'Referrals lookup data retrieved',
            data: lookupData
        });
    } catch (error) {
        console.error('Error in getReferralsLookup controller:', error);
        return next(apiError.internal(error.message, 'getReferralsLookup'));
    }
};

export default {
    getReferrals,
    getReferralsLookup
};
