import client from '@sendgrid/mail'
import { config } from '../config/index.js';
import { MESSEGES } from '../constants/index.js';
import {
    generateEmailVerificationTemplate,
    generateForgotEmailTemplate,
    generateHireContractorTemplate,
    generateNewCommentTemplate,
    generateTeamEmailTemplate,
    generateNewProjectNotifcationTemplate,
    generateNewMessageTemplate,
    generateProjectCreateTemplate,
    generateLoginByMagicLinkTemplate,
    generateTestEmailTemplate
} from './templates/email.js';
import { apiError } from '../utils/index.js'

try {
    if (!config.sendGridApiKey) {
        console.error('SendGrid API key is missing. Email functionality will not work.');
    } else if (!config.sendGridApiKey.startsWith('SG.')) {
        console.error('Invalid SendGrid API key format. Key should start with "SG."');
    } else {
        client.setApiKey(config.sendGridApiKey);
    }
} catch (error) {
    console.error('Error setting SendGrid API key:', error);
}

const templates = {
    'accountVerification': generateEmailVerificationTemplate,
    'accountForgotPassword': generateForgotEmailTemplate,
    'accountTeamEmailVerification': generateTeamEmailTemplate,
    "hireContractor": generateHireContractorTemplate,
    "newComment": generateNewCommentTemplate,
    "projectCreated": generateNewProjectNotifcationTemplate,
    "contractorsMessage": generateNewMessageTemplate,
    "clientProjectCreated": generateProjectCreateTemplate,
    "loginByMagicLink": generateLoginByMagicLinkTemplate,
    "testEmail": generateTestEmailTemplate,
}

const subjects = {
    'accountVerification': MESSEGES.VERIFICATION_EMAIL_SUBJECT,
    'accountForgotPassword': MESSEGES.VERIFICATION_FORGOT_SUBJECT,
    'accountTeamEmailVerification': MESSEGES.VERIFICATION_TEAM_SUBJECT,
    "hireContractor": MESSEGES.HIRE_CONTRACTOR_SUBJECT,
    "projectCreated": MESSEGES.NEW_PROJECT_SUBJECT,
    "newComment": MESSEGES.NEW_COMMENT_SUBJECT,
    "contractorsMessage": MESSEGES.NEW_MESSAGE_SUBJECT,
    "clientProjectCreated": MESSEGES.PROJECT_CREATED_SUBJECT,
    "loginByMagicLink": MESSEGES.LOGIN_BY_MAGIC_LINK_SUBJECT,
    "testEmail": MESSEGES.TEST_EMAIL_SUBJECT,
}

export const sendVerificationEmail = async (sender, params = "reset key...", templateName, next) => {

    try {

        const func = templates[templateName];

        const subject = subjects[templateName]
        const message = {
            personalizations: [
                {
                    to: [
                        {
                            email: sender.email,
                            name: sender.fullName
                        },
                    ]
                },
            ],
            from: {
                email: config.hostEmail,
                name: 'Workless Team'
            },
            subject,
            content: [
                {
                    type: 'text/html',
                    value: func(params)
                }
            ],
        };
        console.log('Sending email to:', sender.email, 'with template:', templateName);
        const data = await client.send(message)
        return data;
    }
    catch (err) {
        console.log(JSON.stringify(err), 'err')

        throw next(apiError.badRequest(MESSEGES.SEND_EMAIL_FAILED, 'send Email'))
    }
}
