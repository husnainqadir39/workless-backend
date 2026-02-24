import { ProjectModel } from "./model.js";
import { apiError, sendVerificationEmail } from "../../utils/index.js";
import { MESSEGES, PROJECT_STATUS } from "../../constants/index.js";
import mongoose from "mongoose";
import { createNotification } from "../activity-notifcations/services.js";
import { ADMIN_ACCOUNT_TYPE } from "../../constants/defaultConstants.js";

export const getProjectByConditions = async (condition, removeFields = "") => {
  return await ProjectModel.findOne({ ...condition }).select(removeFields);
};
export const getallProjectByConditions = async (condition, removeFields = "") => {
  return await ProjectModel.find({ ...condition }).select(removeFields);
};

export const getProjectWithPopulation = async (
  condition,
  populateFields = []
) => {
  const query = ProjectModel.findOne({ ...condition });

  for (const field of populateFields) {
    query.populate(field);
  }

  return await query.lean();
};

export const updateProjectByCondition = async (condition, data) => {
  return await ProjectModel.findOneAndUpdate({ ...condition }, data, {
    new: true,
  });
};

export const createProject = async (data, next) => {
  try {
    return await ProjectModel.create(data);
  } catch (error) {
    console.error("Error creating project:", error);
    throw next(apiError.internal(error, "createProject"));
  }
};

export const updateProjectById = async (projectId, data, next) => {
  try {
    const project = await getProjectByConditions({ _id: projectId });

    if (!project) {
      throw next(
        apiError.badRequest(MESSEGES.PROJECT_NOT_FOUND, "updateProject")
      );
    }

    if (data.file_ids && Array.isArray(data.file_ids)) {
      const existingFileIds = Array.isArray(project.file_ids) ? project.file_ids : [];
      const newFileIds = data.file_ids;
      const mergedFileIds = Array.from(new Set([...existingFileIds, ...newFileIds]));
      data.file_ids = mergedFileIds;
    }

    return await ProjectModel.findOneAndUpdate({ _id: projectId }, data, {
      new: true,
    });
  } catch (error) {
    console.error("Error updating project:", error);
    throw next(apiError.internal(error, "updateProject"));
  }
};

export const deleteProjectFileById = async (projectId, data, next) => {
  try {


    const updatedProject = await ProjectModel.findOneAndUpdate(
      { _id: projectId },
      { $pull: { file_ids: data.fileId } },
      { new: true }
    );

    return updatedProject

  } catch (error) {
    console.error("Error updating project:", error);
    throw next(apiError.internal(error, "updateProject"));
  }
};

export const deleteProjectById = async (projectId, next) => {
  try {
    const project = await getProjectByConditions({ _id: projectId });

    if (!project) {
      throw next(
        apiError.badRequest(MESSEGES.PROJECT_NOT_FOUND, "deleteProject")
      );
    }

    return await ProjectModel.findOneAndDelete({ _id: projectId });
  } catch (error) {
    console.error("Error deleting project:", error);
    throw next(apiError.internal(error, "deleteProject"));
  }
};

export const getAllProjects = async (condition, options = {}) => {
  try {
    const {
      skip = 0,
      limit = 10,
      sort = { createdAt: -1 },
      populate = [],
    } = options;

    const query = ProjectModel.find(condition)
      .sort(sort)
      .skip(skip)
      .limit(limit);

    if (populate && populate.length > 0) {
      for (const field of populate) {
        query.populate(field);
      }
    }

    return await query.lean();
  } catch (error) {
    console.error("Error getting projects:", error);
    throw error;
  }
};

export const countProjectsByCondition = async (condition) => {
  return await ProjectModel.countDocuments(condition);
};

export const addMessageToProject = async (projectId, messageData, next) => {
  try {
    const project = await getProjectByConditions({ _id: projectId });

    if (!project) {
      throw next(
        apiError.badRequest(MESSEGES.PROJECT_NOT_FOUND, "addMessageToProject")
      );
    }

    return await ProjectModel.findOneAndUpdate(
      { _id: projectId },
      {
        $push: { messages: messageData },
        $inc: { commentsCount: 1 },
      },
      { new: true }
    );
  } catch (error) {
    console.error("Error adding message to project:", error);
    throw next(apiError.internal(error, "addMessageToProject"));
  }
};

export const updateMessageInProject = async (
  projectId,
  messageData,
  messageId,
  next
) => {
  try {
    const project = await getProjectByConditions({ _id: projectId });

    if (!project) {
      throw next(
        apiError.badRequest(
          MESSEGES.PROJECT_NOT_FOUND,
          "updateMessageInProject"
        )
      );
    }

    return await ProjectModel.findOneAndUpdate(
      {
        _id: projectId,
        "messages._id": messageId,
      },
      {
        $set: {
          "messages.$.content": messageData.content,
          "messages.$.edited": true,
          "messages.$.updatedAt": new Date(),
        },
      },
      { new: true }
    );
  } catch (error) {
    console.error("Error updating message in project:", error);
    throw next(apiError.internal(error, "updateMessageInProject"));
  }
};

export const getProjectStatistics = async (userId, user) => {
  try {
    // Define all required state types for statistics
    const requiredStates = [
      "Open",
      "In Progress",
      "Completed",
      "Pending",
      "Canceled",
      "Hired",
      "Archived",
    ];

    // Initialize result object with zeros for all required stats
    const result = {
      total: 0,
      favorites: 0,
    };

    // Add zero default for all required states
    requiredStates.forEach((state) => {
      result[state] = 0;
    });

    const userAccountType = user?.accountType;
    let aggregationPipeline = [];

    // Base condition to exclude DRAFT status projects
    const excludeDraftCondition = { status: { $ne: PROJECT_STATUS.DRAFT } };

    if (userAccountType === ADMIN_ACCOUNT_TYPE) {
      aggregationPipeline = [
        {
          $facet: {
            byState: [
              { $match: excludeDraftCondition },
              { $group: { _id: "$state", count: { $sum: 1 } } },
            ],
            total: [
              { $match: excludeDraftCondition },
              { $count: "count" },
            ],
          },
        },
      ];
    } else if (userAccountType === "contractor") {
      aggregationPipeline = [
        {
          $facet: {
            // In Progress projects (contractor has sent messages)
            inProgress: [
              {
                $match: {
                  ...excludeDraftCondition,
                  state: "Open",
                  "messages.userId": new mongoose.Types.ObjectId(userId),
                  hired_contractors: { $size: 0 },
                },
              },
              { $count: "count" },
            ],
            // Open projects (published for all or preferred)
            open: [
              {
                $match: {
                  ...excludeDraftCondition,
                  $or: [
                    { is_published_for_all: true },
                    {
                      preferred_contractors: new mongoose.Types.ObjectId(
                        userId
                      ),
                    },
                  ],
                  state: "Open",
                  hired_contractors: { $size: 0 },
                },
              },
              { $count: "count" },
            ],
            // Hired projects (contractor has been hired)
            hired: [
              {
                $match: {
                  ...excludeDraftCondition,
                  hired_contractors: new mongoose.Types.ObjectId(userId),
                  state: "Completed",
                },
              },
              { $count: "count" },
            ],
            // Invited projects
            invited: [
              {
                $match: {
                  ...excludeDraftCondition,
                  preferred_contractors: new mongoose.Types.ObjectId(userId),
                  state: "Open",
                },
              },
              { $count: "count" },
            ],
            // Favorite projects
            favorites: [
              {
                $match: {
                  ...excludeDraftCondition,
                  is_favorite: true,
                  $or: [
                    { is_published_for_all: true },
                    {
                      preferred_contractors: new mongoose.Types.ObjectId(
                        userId
                      ),
                    },
                  ],
                },
              },
              { $count: "count" },
            ],
            // Other states
            byState: [
              {
                $match: {
                  ...excludeDraftCondition,
                  $or: [
                    { hired_contractors: new mongoose.Types.ObjectId(userId) },
                    {
                      preferred_contractors: new mongoose.Types.ObjectId(
                        userId
                      ),
                    },
                    { is_published_for_all: true },
                  ],
                },
              },
              { $group: { _id: "$state", count: { $sum: 1 } } },
            ],
            // Total accessible projects
            total: [
              {
                $match: {
                  ...excludeDraftCondition,
                  $or: [
                    { hired_contractors: new mongoose.Types.ObjectId(userId) },
                    {
                      preferred_contractors: new mongoose.Types.ObjectId(
                        userId
                      ),
                    },
                    { is_published_for_all: true },
                  ],
                },
              },
              { $count: "count" },
            ],
          },
        },
      ];
    } else {
      // For clients, count projects they own
      aggregationPipeline = [
        {
          $match: {
            ownerId: new mongoose.Types.ObjectId(userId),
            ...excludeDraftCondition,
          },
        },
        {
          $facet: {
            // Count by state
            byState: [{ $group: { _id: "$state", count: { $sum: 1 } } }],
            // Total count
            total: [{ $count: "count" }],
            // Favorites count
            favorites: [{ $match: { is_favorite: true } }, { $count: "count" }],
            // Count of projects with hired contractors
            hired: [
              {
                $match: {
                  $expr: {
                    $gt: [
                      { $size: { $ifNull: ["$hired_contractors", []] } },
                      0,
                    ],
                  },
                },
              },
              { $count: "count" },
            ],
          },
        },
      ];
    }

    const stateStats = await ProjectModel.aggregate(aggregationPipeline);

    // Process aggregation results if available
    if (stateStats && stateStats.length > 0) {
      // Set counts for each statistic category
      if (userAccountType === "contractor") {
        // Set contractor specific counts
        if (stateStats[0].inProgress && stateStats[0].inProgress.length > 0) {
          result["In Progress"] = stateStats[0].inProgress[0].count;
        }

        if (stateStats[0].open && stateStats[0].open.length > 0) {
          result.Open = stateStats[0].open[0].count;
        }

        if (stateStats[0].hired && stateStats[0].hired.length > 0) {
          result.Hired = stateStats[0].hired[0].count;
          result.Completed = stateStats[0].hired[0].count; // Same as hired for contractors
        }

        if (stateStats[0].invited && stateStats[0].invited.length > 0) {
          result.Invited = stateStats[0].invited[0].count;
        }
      }

      // Common stats for both account types
      if (stateStats[0].total && stateStats[0].total.length > 0) {
        result.total = stateStats[0].total[0].count;
      }

      if (stateStats[0].favorites && stateStats[0].favorites.length > 0) {
        result.favorites = stateStats[0].favorites[0].count;
      }

      if (stateStats[0].byState) {
        stateStats[0].byState.forEach((stat) => {
          if (stat._id) {
            result[stat._id] = stat.count;
          }
        });
      }

      // For clients, set hired count
      if (!userAccountType || userAccountType !== "contractor") {
        if (stateStats[0].hired && stateStats[0].hired.length > 0) {
          result.Hired = stateStats[0].hired[0].count;
        }
      }
    }

    return result;
  } catch (error) {
    console.error("Error getting project statistics:", error);
    throw error;
  }
};

export const getProjectMessages = async (projectId, options = {}, req) => {
  try {
    const {
      page = 1,
      limit = 50,
      sort = { "messages.createdAt": -1 },
    } = options;
    const skip = (page - 1) * limit;

    const project = await ProjectModel.findById(projectId)
      .select("messages")
      .lean();

    if (!project || !project.messages) {
      return { messages: [], totalMessages: 0, totalPages: 0 };
    }

    const totalMessages = project.messages.length;
    const totalPages = Math.ceil(totalMessages / limit);

    const sortKey = Object.keys(sort)[0].replace("messages.", "");
    const sortDirection = sort[Object.keys(sort)[0]];

    let messages = [...project.messages];
    messages.sort((a, b) => {
      if (sortDirection === 1) {
        return a[sortKey] < b[sortKey] ? -1 : 1;
      } else {
        return a[sortKey] > b[sortKey] ? -1 : 1;
      }
    });

    messages = messages.slice(skip, skip + limit);

    const userIds = [...new Set(messages.map((msg) => msg.userId))];

    if (userIds.length > 0) {
      const users = await mongoose
        .model("User")
        .find(
          { _id: { $in: userIds } },
          {
            fullName: 1,
            thumbnailUrl: 1,
            accountType: 1,
            longBio: 1,
            shortBio: 1,
            location: 1,
            languages: 1,
            socialLinks: 1,
            createdAt: 1,
            ...(req.user?.accountType === ADMIN_ACCOUNT_TYPE
              && { email: 1 })
          }
        )
        .populate("skills")
        .lean();

      const userMap = {};
      users.forEach((user) => {
        userMap[user._id.toString()] = user;
      });

      messages = messages.map((msg) => ({
        ...msg,
        user: userMap[msg.userId.toString()] || { fullName: "Unknown User" },
      }));
    }

    return { messages, totalMessages, totalPages };
  } catch (error) {
    console.error("Error getting project messages:", error);
    throw error;
  }
};

export const hireContractor = async (
  projectId,
  contractorId,
  userId,
  additionalData = {},
  next
) => {
  try {
    const project = await getProjectByConditions({ _id: projectId });

    if (!project) {
      throw next(
        apiError.badRequest(MESSEGES.PROJECT_NOT_FOUND, "hireContractor")
      );
    }

    // Check if user is the project owner
    if (project.ownerId.toString() !== userId.toString()) {
      throw next(
        apiError.forbidden(
          "Only project owners can hire contractors",
          "hireContractor"
        )
      );
    }

    // Check if contractor already hired
    if (
      project.hired_contractors.some(
        (id) => id.toString() === contractorId.toString()
      )
    ) {
      throw next(
        apiError.badRequest(
          "Contractor is already hired for this project",
          "hireContractor"
        )
      );
    }

    // Check if the contractor exists
    const User = mongoose.model("User");
    const contractor = await User.findById(contractorId);

    if (!contractor) {
      throw next(apiError.badRequest("Contractor not found", "hireContractor"));
    }

    const projectOwner = await User.findById(userId, "fullName");

    await sendVerificationEmail(
      { email: contractor.email, fullName: contractor.fullName },
      {
        contractorFirstName: contractor.firstName,
        clientFullName: contractor.fullName,
        projectName: project?.title,
        projectId: project?._id,
      },
      "hireContractor",
      next
    );

    try {
      await createNotification({
        type: "Project_Hire",
        read: false,
        projectId: project._id,
        message: `You've been hired by ${projectOwner?.fullName || "a client"} for the project "${project.title}"`,
        actionLink: `/projects/${project._id}`,
        userId: contractorId,
      });
    } catch (notificationError) {
      console.error(
        "Error creating notification for contractor:",
        notificationError
      );
    }

    return await ProjectModel.findOneAndUpdate(
      { _id: projectId },
      {
        $addToSet: { hired_contractors: contractorId },
        $set: {
          additionalHireData: { ...additionalData, hiredAt: new Date() },
          state: "Completed",
        },
      },
      { new: true }
    ).populate([
      { path: "ownerId", select: "fullName email" },
      { path: "hired_contractors", select: "fullName email" },
    ]);
  } catch (error) {
    console.error("Error hiring contractor:", error);
    throw next(apiError.internal(error, "hireContractor"));
  }
};

export const getProjectFiles = async (projectId, options = {}) => {
  try {
    const { page = 1, limit = 20, sort = { createdAt: -1 } } = options;
    const skip = (page - 1) * limit;

    // First fetch the project to get file_ids
    const project = await ProjectModel.findById(projectId)
      .select("file_ids")
      .lean();

    if (!project || !project.file_ids || project.file_ids.length === 0) {
      return { files: [], totalFiles: 0, totalPages: 0 };
    }

    // Get total count for pagination
    const totalFiles = project.file_ids.length;
    const totalPages = Math.ceil(totalFiles / limit);

    // Get files with pagination
    const File = mongoose.model("File");

    // Create sort object for mongoose query
    const sortKey = Object.keys(sort)[0];
    const sortDirection = sort[sortKey];
    const sortObj = { [sortKey]: sortDirection };

    // Fetch files with pagination
    const files = await File.find({
      _id: { $in: project.file_ids },
    })
      .sort(sortObj)
      .skip(skip)
      .limit(limit)
      .lean();

    return { files, totalFiles, totalPages };
  } catch (error) {
    console.error("Error getting project files:", error);
    throw error;
  }
};

export const createContractorNotifications = async (project) => {
  try {
    let contractorIds = [];

    if (
      project.preferred_contractors &&
      project.preferred_contractors.length > 0
    ) {
      contractorIds = project.preferred_contractors;
      console.log(
        `Creating notifications for ${contractorIds.length} preferred contractors`
      );
    } else {
      const User = mongoose.model("User");
      const availableContractors = await User.find({
        accountType: "contractor",
        status: "available",
      })
        .select("_id")
        .lean();

      contractorIds = availableContractors.map((contractor) => contractor._id);
      console.log(
        `Creating notifications for ${contractorIds.length} available contractors`
      );
    }

    if (contractorIds.length === 0) {
      console.log("No contractors to notify");
      return true;
    }

    const notificationModel = mongoose.model("ActivityNotifcations");
    const bulkOperations = [];
    const now = new Date();

    const baseNotification = {
      type: "NEW_PROJECT",
      projectId: project._id,
      message: `New project available: "${project.title}"`,
      actionLink: `/projects/${project._id}`,
      read: false,
      createdAt: now,
      updatedAt: now,
    };

    contractorIds.forEach((contractorId) => {
      bulkOperations.push({
        insertOne: {
          document: {
            ...baseNotification,
            userId: contractorId,
          },
        },
      });
    });

    const batchSize = 500;
    for (let i = 0; i < bulkOperations.length; i += batchSize) {
      const batch = bulkOperations.slice(i, i + batchSize);
      await notificationModel
        .bulkWrite(batch, { ordered: false })
        .catch((error) => {
          console.error(
            `Error in bulk notification batch ${i / batchSize + 1}:`,
            error.message
          );
        });
    }

    console.log(`Created notifications for ${contractorIds.length}`);
    return true;
  } catch (error) {
    console.error("Error creating contractor notifications:", error);
    return false;
  }
};
