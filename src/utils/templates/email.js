
import { config } from "../../config/index.js";

// Simple test email template
export const generateTestEmailTemplate = (params) => {
  return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Test Email</title>
</head>
<body>
    <center>
        <h2>This is a test email from Workless</h2>
        <p>Params: ${typeof params === 'object' ? JSON.stringify(params) : params}</p>
        <p>If you received this, your email system is working!</p>
    </center>
</body>
</html>`;
};

export const generateEmailVerificationTemplate = (token) => {
  return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Document</title>
</head>
<body>
    <center>
        <table border="0" cellspacing="0" cellpadding="0" align="center" width="100%" style="max-width:768px;margin-right:auto;margin-left:auto;width:100%!important;font-family:-apple-system,BlinkMacSystemFont,&quot;Segoe UI&quot;,Helvetica,Arial,sans-serif,&quot;Apple Color Emoji&quot;,&quot;Segoe UI Emoji&quot;!important">
            <tbody>
                <tr>
                    <td align="center" style="padding:16px">
                        <img src="https://app.workless.ai/workless/workless-logo.png" alt="worklessTeam" width="100" style="border-style:none" class="CToWUd" data-bit="iit">
                        <h2 style="margin-top:8px!important;margin-bottom:0;font-size:24px;font-weight:400!important;line-height:1.25!important;">Verify your account</h2>
                    </td>
                </tr>
                <tr>
                    <td align="center" style="padding:0;">
                        <table border="0" cellspacing="0" cellpadding="0" width="70%" style=" border:1px solid #e2e4e8; color : #242930 ">
                            <tbody>
                                <tr>
                                    <td style="padding:24px">
                                        <h3 style="    text-align: center;
                                        font-size:20px;font-weight:600;line-height:1.25!important; color :#24292f !important">Workless account verification</h3>
                                        <p style="margin-top:0;margin-bottom:10px">We've noticed that you need to verify your Workless account. No worries, we've got you covered!</p>
                                        <p style="margin-top:0;margin-bottom:10px">Simply click the button below to verify your account:</p>
                                        <table border="0" cellspacing="0" cellpadding="0" align="center" style="margin-bottom: 33px; margin-top:20px;">
                                            <tbody>
                                                <tr>
                                                    <td align="center">
                                                        <a href="${config.frontEndUrl}auth/verify-email?token=${token}" style="background-color:#07131C;color:#fff;text-decoration:none !important;display:inline-block;font-size:inherit;font-weight:500;line-height:1.5;white-space:nowrap;vertical-align:middle;border-radius:.5em;padding:.75em 1.5em;" target="_blank">Verify your account</a>
                                                    </td>
                                                </tr>
                                            </tbody>
                                        </table>
                                        <p style="margin-top:0;margin-bottom:10px">If you don’t verify your account within 3 hours, the link will expire. You can request a new verification link by visiting: <a style=" color:#723BFF !important" href="${config.frontEndUrl}auth/verify-email-resend" target="_blank">${config.frontEndUrl}verify-email</a></p>
                                        <p style="margin-top:0;margin-bottom:10px">Thanks,<br>The Workless Team</p>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </td>
                </tr>
            </tbody>
        </table>
        <table border="0" cellspacing="0" cellpadding="0" align="center" width="100%" style="text-align:center!important">
            <tbody>
                <tr>
                    <td style="padding:16px">
                        <p style="margin-top:0;margin-bottom:10px;color:#6a737d!important;font-size:14px!important;">You're receiving this email because a verification for your Workless account was requested.</p>
                    </td>
                </tr>
            </tbody>
        </table>
    </center>
</body>
</html>`;
};

export const generateLoginByMagicLinkTemplate = (token) => {

  return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Document</title>
</head>
<body>
    <center>
        <table border="0" cellspacing="0" cellpadding="0" align="center" width="100%" style="max-width:768px;margin:auto;width:100%!important;font-family:-apple-system,BlinkMacSystemFont,&quot;Segoe UI&quot;,Helvetica,Arial,sans-serif,&quot;Apple Color Emoji&quot;,&quot;Segoe UI Emoji&quot;">
            <tbody>
                <tr>
                    <td align="center" style="padding:16px">
                        <img src="https://app.workless.ai/workless/workless-logo.png" alt="worklessTeam" width="100" style="border-style:none" class="CToWUd" data-bit="iit">
                        <h2 style="margin-top:8px!important;margin-bottom:0;font-size:24px;font-weight:400!important;line-height:1.25!important;">Complete your signup</h2>
                    </td>
                </tr>
                <tr>
                    <td align="center" style="padding:0;">
                        <table border="0" cellspacing="0" cellpadding="0" width="70%" style="border:1px solid #e2e4e8; color:#242930">
                            <tbody>
                                <tr>
                                    <td style="padding:24px">
                                        <h3 style="text-align: center; font-size:20px;font-weight:600;line-height:1.25!important;color:#24292f!important">You're almost there!</h3>
                                        <p style="margin-top:0;margin-bottom:10px">Welcome to Workless! We’re excited to have you on board.</p>
                                        <p style="margin-top:0;margin-bottom:10px">Click the button below to finish setting up your account:</p>
                                        <table border="0" cellspacing="0" cellpadding="0" align="center" style="margin-bottom:33px; margin-top:20px;">
                                            <tbody>
                                                <tr>
                                                    <td align="center">
                                                        <a href="${config.frontEndUrl}auth/email-signup?token=${token}" style="background-color:#07131C;color:#fff;text-decoration:none!important;display:inline-block;font-size:inherit;font-weight:500;line-height:1.5;white-space:nowrap;vertical-align:middle;border-radius:.5em;padding:.75em 1.5em;" target="_blank">Complete Signup</a>
                                                    </td>
                                                </tr>
                                            </tbody>
                                        </table>
                                        <p style="margin-top:0;margin-bottom:10px">See you inside!<br>The Workless Team</p>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </td>
                </tr>
            </tbody>
        </table>
        <table border="0" cellspacing="0" cellpadding="0" align="center" width="100%" style="text-align:center!important">
            <tbody>
                <tr>
                    <td style="padding:16px">
                        <p style="margin-top:0;margin-bottom:10px;color:#6a737d!important;font-size:14px!important;">You received this email because someone tried to sign up for Workless with your email address.</p>
                    </td>
                </tr>
            </tbody>
        </table>
    </center>
</body>
</html>`;
};

export const generateForgotEmailTemplate = (token) => {
  return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Document</title>
</head>
<body>
    <center>
        <table border="0" cellspacing="0" cellpadding="0" align="center" width="100%" style="max-width:768px;margin-right:auto;margin-left:auto;width:100%!important;font-family:-apple-system,BlinkMacSystemFont,&quot;Segoe UI&quot;,Helvetica,Arial,sans-serif,&quot;Apple Color Emoji&quot;,&quot;Segoe UI Emoji&quot;!important">
            <tbody>
                <tr>
                    <td align="center" style="padding:16px">
                        <img src="https://app.workless.ai/workless/workless-logo.png" alt="worklessTeam" width="100" style="border-style:none" class="CToWUd" data-bit="iit">
                        <h2 style="margin-top:8px!important;margin-bottom:0;font-size:24px;font-weight:400!important;line-height:1.25!important;">Reset your password</h2>
                    </td>
                </tr>
                <tr>
                    <td align="center" style="padding:0;">
                        <table border="0" cellspacing="0" cellpadding="0" width="70%" style=" border:1px solid #e2e4e8; color : #242930 ">
                            <tbody>
                                <tr>
                                    <td style="padding:24px">
                                        <h3 style="    text-align: center;
                                        font-size:20px;font-weight:600;line-height:1.25!important; color :#24292f !important">Workless password reset</h3>
                                        <p style="margin-top:0;margin-bottom:10px">We've noticed that you need to reset your Workless account password. No worries, we've got you covered!</p>
                                        <p style="margin-top:0;margin-bottom:10px">Simply click the button below to reset your password</p>
                                        <table border="0" cellspacing="0" cellpadding="0" align="center" style="margin-bottom: 33px; margin-top:20px;">
                                            <tbody>
                                                <tr>
                                                    <td align="center">
                                                        <a href="${config.frontEndUrl}auth/reset-password?token=${token}" style="background-color:#07131C;color:#fff;text-decoration:none !important;display:inline-block;font-size:inherit;font-weight:500;line-height:1.5;white-space:nowrap;vertical-align:middle;border-radius:.5em;padding:.75em 1.5em;" target="_blank">Reset your password</a>
                                                    </td>
                                                </tr>
                                            </tbody>
                                        </table>
                                        <p style="margin-top:0;margin-bottom:10px">If you don’t forgot your password within 3 hours, the link will expire. You can request a new reset link by visiting: <a style=" color:#723BFF !important" href="${config.frontEndUrl}auth/password-reset-resend-email" target="_blank">${config.frontEndUrl}auth/password-reset-resend-email</a></p>
                                        <p style="margin-top:0;margin-bottom:10px">Thanks,<br>The Workless Team</p>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </td>
                </tr>
            </tbody>
        </table>
        <table border="0" cellspacing="0" cellpadding="0" align="center" width="100%" style="text-align:center!important">
            <tbody>
                <tr>
                    <td style="padding:16px">
                        <p style="margin-top:0;margin-bottom:10px;color:#6a737d!important;font-size:14px!important;">You're receiving this email because a verification for your Workless account was requested.</p>
                    </td>
                </tr>
            </tbody>
        </table>
    </center>
</body>
</html>`;
};

export const generateTeamEmailTemplate = (token) => {
  return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Document</title>

</head>
<body>
    <center>
        <table border="0" cellspacing="0" cellpadding="0" align="center" width="100%" style="max-width:768px;margin-right:auto;margin-left:auto;width:100%!important;font-family:-apple-system,BlinkMacSystemFont,&quot;Segoe UI&quot;,Helvetica,Arial,sans-serif,&quot;Apple Color Emoji&quot;,&quot;Segoe UI Emoji&quot;!important">
            <tbody>
                <tr>
                    <td align="center" style="padding:16px">
                        <img src="https://app.workless.ai/workless/workless-logo.png" alt="worklessTeam" width="100" style="border-style:none" class="CToWUd" data-bit="iit">
                        <h2 style="margin-top:8px!important;margin-bottom:0;font-size:24px;font-weight:400!important;line-height:1.25!important;">Accept your invitaiton!</h2>
                    </td>
                </tr>
                <tr>
                    <td align="center" style="padding:0;">
                        <table border="0" cellspacing="0" cellpadding="0" width="70%" style=" border:1px solid #e2e4e8; color : #242930 ">
                            <tbody>
                                <tr>
                                    <td style="padding:24px">
                                        <h3 style="    text-align: center;
                                        font-size:20px;font-weight:600;line-height:1.25!important; color :#24292f !important">Workless account invitaiton</h3>
                                        <p style="margin-top:0;margin-bottom:10px">You're just a step away from exploring all the amazing features Workless has to offer.</p>
                                        <p style="margin-top:0;margin-bottom:10px">Simply click the button below to accept your invitation:</p>
                                        <table border="0" cellspacing="0" cellpadding="0" align="center" style="margin-bottom: 33px; margin-top:20px;">
                                            <tbody>
                                                <tr>
                                                    <td align="center">
                                                        <a href="${config.frontEndUrl}auth/verify-email?token=${token}&type=team" style="background-color:#07131C;color:#fff;text-decoration:none !important;display:inline-block;font-size:inherit;font-weight:500;line-height:1.5;white-space:nowrap;vertical-align:middle;border-radius:.5em;padding:.75em 1.5em;" target="_blank">Accept Invitation</a>
                                                    </td>
                                                </tr>
                                            </tbody>
                                        </table>
                                        <p style="margin-top:0;margin-bottom:10px">If you fail to verify your account within 3 hours, the link will expire. Please reach out to your company administrator for assistance. </p>
                                        <p style="margin-top:0;margin-bottom:10px">Thanks,<br>The Workless Team</p>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </td>
                </tr>
            </tbody>
        </table>
        <table border="0" cellspacing="0" cellpadding="0" align="center" width="100%" style="text-align:center!important">
            <tbody>
                <tr>
                    <td style="padding:16px">
                        <p style="margin-top:0;margin-bottom:10px;color:#6a737d!important;font-size:14px!important;">You're receiving this email because an invitation to join Workless has been sent to you.</p>
                    </td>
                </tr>
            </tbody>
        </table>
    </center>
</body>
</html>`;
};

export const generateHireContractorTemplate = ({
  contractorFirstName,
  clientFullName,
  projectName,
  projectId,
}) => {
  return `
<!DOCTYPE html>
<html lang="en">

<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>You’re Hired!</title>

  
</head>

<body>
  <center>
    <table border="0" cellspacing="0" cellpadding="0" align="center" width="100%" style=" max-width:768px; margin-right:auto; margin-left:auto; width:100%!important;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif,'Apple Color Emoji','Segoe UI Emoji'!important">
      <tbody>
        <tr>
          <td style="padding: 16px; text-align: center;">
            <img src="https://app.workless.ai/workless/workless-logo.png" alt="worklessTeam" width="100" style="border-style: none;">
          </td>
        </tr>
        <tr>
          <td style="padding: 24px; border: 1px solid #e2e4e8; border-radius: 8px;">
            <h3 style="font-size: 20px; font-weight: 600; color: #24292f; text-align: center; margin-bottom: 16px;">
              You’ve Been Hired!</h3>
              
            <p style="font-size: 16px; margin-bottom: 16px;">Hey ${contractorFirstName},</p>
            <p style="font-size: 16px; margin-bottom: 16px;">Great news — ${clientFullName} just hired you for their
              project "<strong>${projectName}</strong>"!</p>
            <p style="font-size: 16px; margin-bottom: 16px;">The client will reach out soon. If you don't hear from them
              within 4 hours, feel free to send a gentle reminder.</p>
            <p style="font-size: 16px; margin-bottom: 16px;">Thanks for putting in the effort, we are excited to see
              what you create!</p>

            <div
              style="background-color: #f8f9fa; padding: 10px 20px; border-left: 4px solid #07131C; border-radius: 5px; margin-bottom: 20px;">
              <p style="font-size: 16px; font-weight: bold; color: #07131C; margin-bottom: 5px;">Project: ${projectName}
              </p>
              <p style="font-size: 14px; color: #555; margin-bottom: 6px;">Client: ${clientFullName}</p>
            </div>

            <table border="0" cellspacing="0" cellpadding="0" align="center"
              style="margin-bottom: 20px; margin-top:10px;">
              <tbody>
                <tr>
                  <td align="center">
                    <a href="${config.frontEndUrl}projects/${projectId}"
                      style="background-color:#07131C;color:#fff;text-decoration:none !important;display:inline-block;font-size:16px;font-weight:600;line-height:1.5;border-radius:25px;padding:.75em 1em;"
                      target="_blank"> Go to Project</a>
                  </td>
                </tr>
              </tbody>
            </table>
            <p style="margin-top:0;margin-bottom:10px;font-size:16px;">Best regards,<br>The Workless Team</p>


          </td>
        </tr>
        <tr>
          <td style="padding: 16px; text-align: center;">
            <p style="font-size: 14px; color: #6a737d;">You're receiving this email because you were hired for a project
              on Workless.</p>
          </td>
        </tr>
      </tbody>
    </table>
  </center>
</body>

</html>`;
};

export const generateNewCommentTemplate = ({
  contractorFirstName,
  userImage,
  clientFullName,
  projectName,
  projectId,
  clientMessage,
}) => {
  return `

    <!DOCTYPE html>
    <html lang="en">
    
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>New Message on Your Project</title>

       <style>
      .email-table {
        width: 70% !important;
      }
      @media only screen and (max-width: 600px) {
        .email-table {
          width: 90% !important;
        }
      }
    </style>
    </head>
    
    <body>
      <center>
        <table border="0" cellspacing="0" cellpadding="0" align="center" width="100%"
          style="max-width:768px;margin:auto;width:100%!important;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;">
          <tbody>
            <tr>
              <td align="center" style="padding:16px">
                <img src="https://app.workless.ai/workless/workless-logo.png" alt="Workless Team" width="100" style="border-style:none">
              </td>
            </tr>
            <tr>
              <td align="center" style="padding:0;">
                <table border="0" cellspacing="0" cellpadding="0" class="email-table"
                  style="border:1px solid #e2e4e8;background-color:#ffffff;border-radius:8px;">
                  <tbody>
                    <tr>
                      <td style="padding:24px">
                        <h2 style="text-align:center;font-size:26px;font-weight:bold;color:#24292f;margin-bottom:20px;">
                          New Message on Your Project</h2>
                        
                        <div style="text-align:center;margin-bottom:20px;">
                          <img src=${userImage} alt=${clientFullName} width="80" height="80"
                            style="border-radius:50%;border:3px solid #07131C;">
                          <p style="font-size:18px;font-weight:600;color:#07131C;margin:10px 0 5px;">${clientFullName}</p>
                          <p style="font-size:14px;color:#6a737d;margin:0;">sent a message regarding</p>
                          <p style="font-size:16px;font-weight:600;color:#07131C;margin:5px 0;">${projectName}</p>
                        </div>

                        <div style="padding:20px;border:1px solid #e2e4e8;border-radius:8px;background-color:#f8f9fa;margin-bottom:30px;">
                          <p style="font-size:18px;color:#555;line-height:1.5;margin:0;text-align:center;">
                           ${clientMessage}
                          </p>
                        </div>

                        <table border="0" cellspacing="0" cellpadding="0" align="center" style="margin-bottom:20px;">
                          <tbody>
                            <tr>
                              <td align="center">
                               <a href="${config.frontEndUrl}projects/${projectId}" style="background-color:#07131C; color:#fff; text-decoration:none; padding:0.75em 1.5em; border-radius:0.5em;" target="_blank">
                                  Go to Project
                                </a>
                              </td>
                            </tr>
                          </tbody>
                        </table>

                          <p style="margin-top:0;margin-bottom:10px;font-size:16px;">Best regards,<br>The Workless Team</p>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </td>
            </tr>

            <tr>
              <td style="padding:16px;text-align:center;">
                <p style="margin-top:0;margin-bottom:10px;color:#6a737d;font-size:14px;">
                  You are receiving this email because a new message was sent on your project.
                </p>
              </td>
            </tr>
          </tbody>
        </table>
      </center>
    </body>
    
    </html>`;
};

export const generateNewProjectNotifcationTemplate = ({ project ,email , fullName}, userData) => {  
  const description = project?.description || "No description available.";
  const truncatedDescription =
    description.length > 250 ? description.slice(0, 250) + "..." : description;
  return `<!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>New Project Notification</title>
         <style>
      .email-table {
        width: 70% !important;
      }
      @media only screen and (max-width: 600px) {
        .email-table {
          width: 90% !important;
        }
      }
    </style>
    </head>
    <body>
        <center>
            <table border="0" cellspacing="0" cellpadding="0" align="center" width="100%" style="max-width:768px;margin-right:auto;margin-left:auto;width:100%!important;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif,'Apple Color Emoji','Segoe UI Emoji'!important">
                <tbody>
                    <tr>
                         <td align="center" style="padding:16px">
                            <img src="https://app.workless.ai/workless/workless-logo.png" alt="worklessTeam" width="100" style="border-style:none">
                        </td>
                    </tr>
    
                    <tr>
                        <td align="center" style="padding:0;">
                            <table border="0" cellspacing="0" cellpadding="0" class="email-table" style="border:1px solid #e2e4e8;color:#242930;background-color:#ffffff;border-radius:8px;">
                                <tbody>
                                    <tr>
                                        <td style="padding:24px">
                                            <h3 style="text-align:center;font-size:20px;font-weight:600;line-height:1.25!important;color:#24292f!important">Project Alert!A New Opportunity Awaits!</h3>
                                            <p style="margin-top:0;margin-bottom:10px">Hello, ${fullName}</p>
                                            <p style="margin-top:0;margin-bottom:10px">We are thrilled to announce a new and exciting project that could align perfectly with your expertise and interests. This is your chance to contribute to a cutting-edge initiative and make a lasting impact.Below are the project details:</p>
                                            
                                            <div style="background-color:#f8f9fa;padding-top:1px; padding-bottom:19px; padding-left:10px; border-left:4px solid #07131C;border-radius:5px;margin-bottom:20px;">
                                                <p style="font-size:16px;font-weight:bold;color:#07131C;margin-bottom:5px;">${project?.title}</p>
                                               
                                                   <p style="font-size: 14px; color: #555; text-align: center; line-height: 1.5; margin:0; margin-bottom:6px;">
                                                 ${truncatedDescription}</p>
                                                 <p style="font-weight: 600; display:inline-block; font-size: 14px; color: #555; margin: 0;">Urgency: 
                                                        <span style="padding:5px 10px;font-size:14px;font-weight:600;color:#555;border-radius:12px;">
                                                            ${project?.urgency || "Flexible"}
                                                        </span>
                                                    </p>
                                                     <p style="font-weight: 600; display:inline-block;  font-size: 14px; color: #555; margin: 0;">Project-Type:  ${project?.project_type}</p>
                                            </div>
    
                                          
    
                                            <p style="margin-top:0;margin-bottom:20px">This is an exciting opportunity to work on a new and dynamic project. We encourage you to review the details and consider applying for this project. Click the button below to access the full project page and express your interest:</p>
    
                                            <!-- View Project Button -->
                                            <table border="0" cellspacing="0" cellpadding="0" align="center" style="margin-bottom: 20px; margin-top:10px;">
                                                <tbody>
                                                    <tr>
                                                         <td align="center">
                                                        <a href="${config.frontEndUrl}projects/${project?._id}" style="background-color:#07131C;color:#fff;text-decoration:none !important;display:inline-block;font-size:16px;font-weight:600;line-height:1.5;border-radius:25px;padding:.75em 1em;" target="_blank">Explore This Opportunity</a>
                                                    </td>
                                                    </tr>
                                                </tbody>
                                            </table>
                                              <p style="margin-top:0;margin-bottom:10px;font-size:16px;">Best regards,<br>The Workless Team</p>
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:16px;text-align:center;">
                          <p style="margin-top:0;margin-bottom:10px;color:#6a737d!important;font-size:14px!important;">You're receiving this email because a new and exciting project has been added in Workless.</p>

                        </td>
                    </tr>
                </tbody>
            </table>
        </center>
    </body>
    </html>`;
};

export const generateNewMessageTemplate = ({
  userName,
  userImage,
  messageContent,
  projectId,
}) => {
  return `<!DOCTYPE html>
  <html lang="en">
  
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>New Project Notification</title>
     <style>
      .email-table {
        width: 70% !important;
      }
      @media only screen and (max-width: 600px) {
        .email-table {
          width: 90% !important;
        }
      }
    </style>
  </head>
  
  <body>
    <center>
      <table border="0" cellspacing="0" cellpadding="0" align="center" width="100%"
        style="width:100%!important;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif,'Apple Color Emoji','Segoe UI Emoji'!important">
        <tbody>
          <tr>
            <td align="center" style="padding:16px">
              <img src="https://app.workless.ai/workless/workless-logo.png" alt="worklessTeam" width="100" style="border-style:none">
            </td>
          </tr>
  
          <tr>
            <td align="center" style="padding:0;">
              <table border="0" cellspacing="0" cellpadding="0" class="email-table"
                style="border:1px solid #e2e4e8;color:#242930;background-color:#ffffff;border-radius:8px;">
                <tbody>
                  <tr>
                    <td style="padding:24px">
                      <h2
                        style="text-align: center; font-size: 26px; font-weight: bold; color: #24292f; margin-bottom: 20px;">
                        You've a New Message!</h2>
                      <div style="text-align:center;margin-bottom:20px;">
                        <img src="${userImage || "https://app.workless.ai/workless/avatar-placeholder.png"}" alt="${userName}" width="100px" height="100px" style="border-radius: 50%; margin-right: 15px; border: 3px solid #07131C;">
                        <p style="font-size: 24px; font-weight: 600; color: #07131C; margin: 0;">${userName}</p>
                      </div>
                      <div
                        style="padding:20px; padding-top:0px; border: 1px solid #e2e4e8; border-radius: 8px; background-color: #f8f9fa; 
                                                    margin-bottom: 30px; max-width:400px; margin:auto;  overflow: hidden;">
                        <p
                          style="font-size: 18px; color: #555; text-align: center; line-height: 1.5; 
                                                        overflow: hidden; text-overflow: ellipsis; white-space: nowrap; display: block;">
                          ${messageContent.slice(0, 250)}${messageContent.length > 250 ? "..." : ""}
                        </p>
                      </div>
                      <table border="0" cellspacing="0" cellpadding="0" align="center"
                        style="margin-bottom: 20px; margin-top:10px;">
                        <tbody>
                          <tr>
                            <td align="center">
                              <a href="${config.frontEndUrl}projects/${projectId}"
                                style="background-color:#07131C;color:#fff;text-decoration:none !important;display:inline-block;font-size:16px;font-weight:600;line-height:1.5;border-radius:25px;padding:.75em 1em;"
                                target="_blank">Reply to Message</a>
                            </td>
                          </tr>
  
                        </tbody>
                      </table>
                      <p style="margin-top:0;margin-bottom:10px;font-size:16px;">Best regards,<br>The Workless Team</p>
                    </td>
                  </tr>
                </tbody>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:16px;text-align:center;">
              <p style="margin-top:0;margin-bottom:10px;color:#6a737d!important;font-size:14px!important;">You are
                receiving this email because a new message was sent through Workless.</p>
  
            </td>
          </tr>
        </tbody>
      </table>
    </center>
  </body>
  
  </html>`;
};

export const generateProjectCreateTemplate = ({
  projectName,
  projectDescription,
  projectId,
  urgency,
  projectType,
  clientFullName,
}) => {
  const truncatedDescription =
    projectDescription.length > 250
      ? projectDescription.slice(0, 250) + "..."
      : projectDescription;
  return `<!DOCTYPE html>
  <html lang="en">
  <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Project Successfully Created</title>

       <style>
    .email-table {
      width: 70% !important;
    }
    @media only screen and (max-width: 600px) {
      .email-table {
        width: 90% !important;
      }
    }
  </style>
  </head>
  <body>
      <center>
          <table border="0" cellspacing="0" cellpadding="0" align="center" width="100%" style="max-width:768px;margin-right:auto;margin-left:auto;width:100%!important;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif,'Apple Color Emoji','Segoe UI Emoji'!important">
              <tbody>
                  <tr>
                       <td align="center" style="padding:16px">
                          <img src="https://app.workless.ai/workless/workless-logo.png" alt="worklessTeam" width="100" style="border-style:none">
                      </td>
                  </tr>
  
                  <tr>
                      <td align="center" style="padding:0;">
                          <table border="0" cellspacing="0" cellpadding="0" class="email-table" style="border:1px solid #e2e4e8;color:#242930;background-color:#ffffff;border-radius:8px;">
                              <tbody>
                                  <tr>
                                      <td style="padding:24px">
                                          <h3 style="text-align:center;font-size:20px;font-weight:600;line-height:1.25!important;color:#24292f!important">Project Successfully Created!</h3>
                                          <p style="margin-top:0;margin-bottom:10px">Hello,${clientFullName}</p>
                                          <p style="margin-top:0;margin-bottom:10px">Your project "<span style="font-size:16px; font-weight:500;"><a href="${config.frontEndUrl}projects/${projectId}" style="text-decoration:none; color:black;" target="_blank">${projectName}</a></span>" is now live on Workless!</p>
                                          <p style="margin-top:0;margin-bottom:10px">We're already matching you with top experts who've got the right skills and availability—so no need to search or vet anyone yourself.</p>
                                          <p style="margin-top:0;margin-bottom:20px">You'll hear from the best-fit expert(s) soon. They'll ask a few questions to fully understand your needs before giving an estimate. Just keep an eye on your project page and reply when you can—it'll help get things moving faster and more accurately.</p>
                                        <a href="${config.frontEndUrl}projects/${projectId}" style="text-decoration:none;" target="_blank">
                                         <div style="background-color:#f8f9fa;padding-top:1px;padding-bottom:19px;padding-left:10px;border-left:4px solid #07131C;border-radius:5px;margin-bottom:20px;">
    
                                         <p style="font-size:16px;font-weight:bold;color:#07131C;margin-bottom:5px;">
                                          Project Name: ${projectName}
                                         <img src="https://app.workless.ai/workless/external-link.png" alt="external link" width="14" height="14" style="vertical-align:middle;margin-left:6px;" />
                                         </p>
    
                                        <p style="font-size:14px;color:#555;text-align:center;line-height:1.5;margin:0;margin-bottom:6px;">
                                        ${truncatedDescription}
                                         </p>
    
                                        <p style="font-weight:600;display:inline-block;font-size:14px;color:#555;margin:0;">
                                        Urgency: 
                                       <span style="padding:5px 10px;font-size:14px;font-weight:600;color:#555;border-radius:12px;">
                                        ${urgency}
                                       </span>
                                       </p>
    
                                      <p style="font-weight:600;display:inline-block;font-size:14px;color:#555;margin:0;">
                                      Project-Type: ${projectType}
                                      </p>

                                     </div>
                                      </a>
                                     <p style="margin-top:0;margin-bottom:10px">
                                      Thanks for trusting Workless! We've got it from here, and we're excited to help you get great results.
                                      If you ever need anything, our Happiness Heroes are just an email away:
                                        <a href="mailto:support@workless.ai" style="color:#007bff;text-decoration:none;">support@workless.ai</a>.
                                      </p>
                                      <p style="margin-top:0;margin-bottom:10px;font-size:16px;">
                                       Best regards,<br>The Workless Team
                                      </p>

                                      </td>
                                  </tr>
                              </tbody>
                          </table>
                      </td>
                  </tr>
                  <tr>
                      <td style="padding:16px;text-align:center;">
                        <p style="margin-top:0;margin-bottom:10px;color:#6a737d!important;font-size:14px!important;">You're receiving this email because a new project has been successfully created in Workless.</p>

                      </td>
                  </tr>
              </tbody>
          </table>
      </center>
  </body>
  </html>`;
};

// Update: New Message in Your Project Thread
