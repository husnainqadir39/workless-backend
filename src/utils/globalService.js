import moment from "moment";
import { apiError } from "./apiErrorHandler.js";
import { isValidObjectId } from "./func.js";
import { MESSAGES } from "../constants/index.js";
import { APP_STATUS } from '../constants/index.js';

const formatDates = (document, dateFields = ['createdAt', 'updatedAt', 'modifiedAt']) => {
    const formattedDocument = { ...document };

    dateFields.forEach((field) => {
        if (formattedDocument[field]) {
            formattedDocument[field] = moment(formattedDocument[field]).isValid()
                ? moment(formattedDocument[field]).format('MM-DD-YYYY HH:mm:ss')
                : '';
        }
    });

    return formattedDocument;
};


class GlobalService {
    constructor(Model) {
        if (!Model) {
            throw new Error("A valid Model is required to initialize GlobalService.");
        }
        this.Model = Model;
    }

    async populateDocuments(documents, populate) {
        try {
            if (!this.Model) {
                throw new Error("Model is not defined.");
            }

            if (Array.isArray(populate)) {
                await this.Model.populate(documents, populate)
            } else {
                await this.Model.populate(documents, populate);
            }
            return documents;
        } catch (error) {
            throw new Error(`Failed to populate documents: ${error.message}`);
        }
    }


    async getOneByConditions(condition, removeFields = '') {
        return await this.Model.findOne({ ...condition }).select(removeFields);
    }

    async getByIds(ids, options = {}) {
        if (!Array.isArray(ids)) {
            throw new Error('IDs must be an array');
        }
        if (ids.every(id => isValidObjectId(id))) {
            throw new Error(MESSAGES.INVALID_IDS);
        }
        const { select, populate } = options;
        const query = this.Model.find({ _id: { $in: ids } });
        if (select) query.select(select);
        if (populate) {
            if (Array.isArray(populate)) {
                populate.forEach((p) => query.populate(p));
            } else {
                query.populate(populate);
            }
        }
        const documents = await query;
        if (!documents?.length) return [];
        return documents.map((doc) => doc.toJSON());
    }

    async getById(id, options = {}) {
        if (isValidObjectId(id)) throw new Error(MESSAGES.INVALID_ID);;

        const { select, populate } = options;
        const query = this.Model.findById(id);
        if (select) query.select(select);

        if (populate) {
            if (Array.isArray(populate)) {
                populate.forEach((p) => query.populate(p));
            } else {
                query.populate(populate);
            }
        }
        const document = await query
        if (!document) return null;
        return document?.toJSON();

    }

    async getAll(filters = {}, options = {}) {
        const { limit, skip, sort, select, populate } = options;
        const query = this.Model.find(filters);

        if (select) query.select(select);
        if (sort) query.sort(sort);
        if (limit) query.limit(limit);
        if (skip) query.skip(skip);
        if (populate) {
            if (Array.isArray(populate)) {
                populate.forEach((p) => query.populate(p));
            } else {
                query.populate(populate);
            }
        }

        const documents = await query
        if (!documents?.length)
            return []
        return documents.map((doc) => doc.toJSON());
    }

    async create(data, options = {}) {
        const document = new this.Model(data);
        await document.save();

        const { populate } = options;
        if (populate) {
            await this.populateDocuments(document, populate);
        }

        return await document;
    }

    async createMany(dataArray, options = {}) {

        if (!Array.isArray(dataArray)) {
            throw new Error('Input must be an array');
        }

        let insertedDocuments = await this.Model.insertMany(dataArray);
        const { populate } = options;
        if (populate) {
            return await this.Model.populate(insertedDocuments, populate);
        }

        return insertedDocuments;
    }

    async update(id, updateFields, options = {}) {

        if (isValidObjectId(id)) throw new Error(MESSAGES.INVALID_ID);;

        const { populate } = options;

        let document = await this.Model.findByIdAndUpdate(id, updateFields, {
            new: true,
            runValidators: true,
        });

        if (populate) {
            await this.populateDocuments(document, populate);
        }

        if (!document) throw new Error(`${this.Model.modelName} not found`);
        return document;
    }

    async updateMany(ids, updateFieldsArray, options = {}) {
        if (!Array.isArray(ids) || !Array.isArray(updateFieldsArray)) {
            throw new Error('IDs and updateFields must be arrays');
        }

        if (ids.every(id => isValidObjectId(id))) {
            throw new Error(MESSAGES.INVALID_ID);
        }

        const bulkOps = ids.map((id, index) => ({
            updateOne: {
                filter: { _id: id },
                update: { $set: updateFieldsArray[index] },
            },
        }));

        await this.Model.bulkWrite(bulkOps);

        let documents = await this.Model.find({ _id: { $in: ids } });
        if (options.populate) {
            documents = await this.populateDocuments(documents, options.populate);
        }

        return documents;
    }

    async deleteOne(id) {
        if (isValidObjectId(id)) {
            throw apiError.badRequest(MESSAGES.INVALID_IDS);
        }

        const existingDoc = await this.Model.findOne({ _id: id }, { _id: 1 }).lean();

        if (!existingDoc) {
            throw apiError.badRequest(MESSAGES.PROVIDER_RECORD_INVALID);
        }

        const result = await this.Model.updateOne(
            { _id: id },
            { $set: { status: APP_STATUS.ARCHIVED, modifiedAt: new Date() } }
        );

        return result?.modifiedCount || 1;
    }

    async deleteMany(ids) {

        if (!Array.isArray(ids)) {
            throw apiError.badRequest(MESSAGES.INVALID_IDS);
        }

        const areValidIds = ids.every((id) => isValidObjectId(id));
        if (areValidIds) {
            throw apiError.badRequest(MESSAGES.INVALID_IDS);
        }

        const existingDocs = await this.Model.find({ _id: { $in: ids } }, { _id: 1 }).lean();
        const existingIds = existingDocs.map((doc) => doc._id.toString());

        const missingIds = ids.filter((id) => !existingIds.includes(id));

        if (missingIds.length > 0) {
            throw apiError.badRequest(MESSAGES.PROVIDER_RECORD_INVALID);
        }

        const result = await this.Model.updateMany(
            { _id: { $in: ids } },
            { $set: { status: APP_STATUS.ARCHIVED, modifiedAt: new Date() } }
        );
        return result?.modifiedCount || ids?.length;
    }

    async findAllAggregation(matchQuery = {}, options = {}) {
        const { limit, skip, sort, select, populate, status } = options;

        const pipeline = [];

        if (!status) {
            matchQuery.status = { $in: [APP_STATUS.ACTIVE, APP_STATUS.DRAFT] };
        } else {
            matchQuery.status = Array.isArray(status) ? { $in: status } : status;
        }

        if (populate) {
            const populateFields = Array.isArray(populate) ? populate : [populate];
            populateFields.forEach((pop) => {
                pipeline.push({
                    $lookup: {
                        from: pop.model,
                        localField: pop.localField,
                        foreignField: pop.foreignField || '_id',
                        as: pop.as,
                    },
                });
                pipeline.push({
                    $unwind: { path: `$${pop.as}`, preserveNullAndEmptyArrays: true },
                });
            });
        }

        if (Object.values(matchQuery)) {
            pipeline.push({ $match: matchQuery });
        }

        if (sort) {
            pipeline.push({ $sort: sort });
        }

        if (skip) {
            pipeline.push({ $skip: skip });
        }
        if (limit) {
            pipeline.push({ $limit: limit });
        }

        if (select) {
            const projection = select.reduce((acc, field) => ({ ...acc, [field]: 1 }), {});
            pipeline.push({ $project: projection });
        }

        // FIX: Remove the extra array wrapping - this was causing the pipeline to be incorrect
        const documents = await this.Model.aggregate(pipeline);
        if (!documents?.length) return []

        const transformedDocuments = documents.map((doc) => formatDates(doc));

        return transformedDocuments.length ? transformedDocuments : [];

    }

    async findAllAggregationCount(matchQuery = {}, options = {}) {
        const { status, populate } = options;

        const pipeline = [];

        if (!status) {
            matchQuery.status = { $in: [APP_STATUS.ACTIVE, APP_STATUS.DRAFT] };
        } else {
            matchQuery.status = Array.isArray(status) ? { $in: status } : status;
        }

        if (populate) {
            const populateFields = Array.isArray(populate) ? populate : [populate];
            populateFields.forEach((pop) => {
                pipeline.push({
                    $lookup: {
                        from: pop.model,
                        localField: pop.localField,
                        foreignField: '_id',
                        as: pop.as,
                    },
                });
                pipeline.push({
                    $unwind: { path: `$${pop.as}`, preserveNullAndEmptyArrays: true },
                });
            });
        }

        if (Object.keys(matchQuery).length > 0) {
            pipeline.push({ $match: matchQuery });
        }

        pipeline.push({ $count: "totalCount" });

        const result = await this.Model.aggregate(pipeline);

        return result.length ? result[0].totalCount : 0;
    }

    async countDocuments(filters = {}) {
        return await this.Model.countDocuments(filters);
    }
}


export default GlobalService;
