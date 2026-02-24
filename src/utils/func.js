import { UserModel } from '../modules/users/model.js'
import mongoose from 'mongoose'
import { sendVerificationEmail } from './email.js'

export const TitleToSlug = (title) => {
  if (!title) return ''
  if (title) {
    let slug = title.toLowerCase().trim()

    slug = slug.replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')

    slug = slug.replace(/-+/g, '-')

    slug = slug.replace(/-$/g, '').startsWith('_') ? slug.replace('-', '') : slug.replace(/-$/g, '')

    return slug.trim()
  } else {
    return ''
  }
}

export const isValidObjectId = (id) => !mongoose.Types.ObjectId.isValid(id)


export async function generateUniqueUsername(proposedName) {
  let username = TitleToSlug(proposedName)
  try {
    const data = await UserModel.findOne({ username })
    if (data) {
      username += Math.floor(Math.random() * 100 + 1)
      return generateUniqueUsername(username)
    }
    return username
  } catch (error) {
    return ''
  }
}

export const sendEmailToAllAvailableContractors = async (project, owner) => {
  try {
    if (!project) {
      throw new Error('Invalid Project: Project object is required')
    }

    let contractors = [];

    

    if (project.preferred_contractors && project.preferred_contractors.length > 0) {
      // Send emails only to preferred contractors
      contractors = await UserModel.find({
        _id: { $in: project.preferred_contractors },
        email: { $exists: true, $ne: '' },
        isAccountEnable: true,
      }).select('email fullName firstName').lean();

      console.log(`Found ${contractors.length} preferred contractors for project ${project.title}`);
    } else {
      contractors = await UserModel.find({
        accountType: 'contractor',
        status: 'available',
        isAccountEnable: true,
        email: { $exists: true, $ne: '' }
      }).select('email fullName firstName').lean();

      console.log(`No preferred contractors specified. Sending to all ${contractors.length} available contractors`);
    }

    if (!contractors || contractors.length === 0) {
      console.log('No contractors found for email notification')
      return
    }

    const batchSize = 50
    const totalContractors = contractors.length

    for (let i = 0; i < totalContractors; i += batchSize) {
      const batch = contractors.slice(i, i + batchSize)

      Promise.all(
        batch.map(contractor => {
          if (!contractor.email) return Promise.resolve();

          return sendVerificationEmail(
            { email: contractor.email, fullName: contractor.fullName },
            { project, email: contractor.email, fullName: contractor.fullName },
            'projectCreated'
          ).catch(err => {
            console.error(`Failed to send email to ${contractor.email}:`, err);
            return Promise.resolve(); // Don't let a single email failure stop the batch
          });
        })
      ).catch(error => {
        console.error('Error in email batch processing:', error);
      });
    }

    console.log(`Started email sending process for ${totalContractors} contractors`);
    return true;
  } catch (error) {
    console.error('Error sending email to contractors:', error);
    return false; // Don't throw, as this is running asynchronously
  }
}

