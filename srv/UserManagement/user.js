const cds = require('@sap/cds');
const axios = require("axios");
const nodemailer = require('nodemailer');
const { BlobServiceClient, BlockBlobClient } = require("@azure/storage-blob");
const { MongoClient } = require("mongodb");
var smtpTransport = require("nodemailer-smtp-transport");
const { ObjectId } = require('bson');
const mongodb = require('mongodb');
const { messages } = require('../PdfDownload/Mainfiles/form');
const IDP_USERNAME = "858b5457-bbe5-4fff-9b15-400baf0afe64";
const IDP_PASSWORD = "h:98.ZZl1e[KKCI3ZWfuOOsY26cJebUyCg4";
const IDP_ENDPOINT = "https://a8emy1lrr.accounts.ondemand.com";
// const uri = "mongodb://Amiya:Amiya1999@74.225.222.62:27017/";
const uri = "mongodb+srv://azure:omJdbFpGU5RJBqQm@cluster1.qbami.mongodb.net/?retryWrites=true&w=majority&appName=Cluster1";
let client = new MongoClient(uri, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
});
const connectionString = "DefaultEndpointsProtocol=https;AccountName=agpcgpdevqa;AccountKey=QJlMO+so0Wm4Dbgt8L4UWFEfMNS4ZBA/zaAQ76S9IT+08VTppAaBYgiQfvBNNxffyy245TgA4+p7+AStyxcpeQ==;EndpointSuffix=core.windows.net";
const containerName = "qam-files";
const db = client.db("AGPTRIAL").collection("Users");

// module.exports = cds.service.impl(async function () {
//     const { Users } = this.entities;


async function uploadImageToAzure(username, imageurl, imagefilename) {
    const blobServiceClient =
        BlobServiceClient.fromConnectionString(connectionString);
    const containerClient = blobServiceClient.getContainerClient(containerName);
    const uniqueFilePath = `${username}_${imagefilename}`;
    const blockBlobClient = containerClient.getBlockBlobClient(uniqueFilePath);

    const buffer = Buffer.from(imageurl, "base64");
    await blockBlobClient.upload(buffer, buffer.length);
    console.log(`Image uploaded to Azure Blob Storage: ${blockBlobClient.url}`);
    return blockBlobClient.url;
}

// Helper functions
function isInternalEmail(username) {
    return username.endsWith('@think-gas.com');
}

function isExternalEmail(username) {
    return !username.endsWith('@think-gas.com');
}

const defaultDocument = {
    departments: [],
    isDeleted: false,
    adminType: "",
    privilege: {},
    // {
    //     privilegeList: [],
    //     admins: 0,
    //     users: 0,
    //     dashboard: 0,
    //     departments: 0,
    //     devices: 0,
    //     forms: 0,
    //     category: 0,
    //     downloads: 0,
    //     tasks: 0,
    //     documents: 0,
    //     appSettings: 0,
    // },
    imageurl: "",
    isUserLocatorActive: false,
    selectedGroupList: [],
    isUserUpdatePermissionActive: false,
    admingroup: null,
    assignedLayers: [],
    zone: null,
    adminlist: [],
    createdBy: null,
    createdByMailID: null,
    isFirstLogin: false,
    deviceDetails: [],
    lastLoggedInTime: new Date(),
    UserName: "",
    type: 0,
    password: "",
    doj: new Date(),
    dob: new Date(),
    createdDateTime: new Date(),
    accountLockedOn: null,
    numberOfAttemptsWithWrongPassword: 0,
    isAccountLocked: false,
};

function mergePayloadWithDefaults(payload) {
    const mergedDocument = { ...defaultDocument, ...payload };

    if (payload.privilege) {
        mergedDocument.privilege = { ...defaultDocument.privilege, ...payload.privilege };
    }

    return mergedDocument;
}



async function getUserType(AdminType) {
    const type = (() => {
        switch (AdminType) {
            case "Super User":
                return 0;
            case "Power User":
                return 1;
            case "Field User":
                return 2;
            case "Quality User":
                return 7;
            case "Corporate Quality User":
                return 7;
            case "Store User":
                return 8;
            case "Business User":
                return 10;
            default:
                return -1;
        }
    })();
    return type
}

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: "kalaikovanb143@gmail.com",
        pass: "jkph uixx uemx sxbc",
    },
});
// var transporter = nodemailer.createTransport(smtpTransport({
//     host: "smtp.office365.com",
//     secureConnection: false,
//     port: "587",
//     auth: {
//         user: "noreply.qcm@think-gas.com",
//         pass: "Quk98571"
//     }
// }));

async function sendEmail(to, subject, text) {
    const mailOptions = {
        from: 'noreply.qcm@think-gas.com',
        to,
        subject,
        text,
    };

    try {
        await transporter.sendMail(mailOptions);
        console.log(`Email sent to ${to}`);
    } catch (error) {
        console.error(`Error sending username to ${to}:`, error);
        throw new Error('Error sending username');
    }
}

async function UserCreation(req, callback) {
    const data = req.data;
    const {
        username,
        name,
        lastname,
        phone,
        adminType,
        departments,
        imageurl,
        vendors,
        createdByMailID, createdBy, signature
    } = data;

    const adminTypes = await getUserType(adminType)
    var extraPayload = {};
    console.log(adminTypes)
    // Duplicate username check
    const userExists = await db.find({ username, isDeleted: false }).toArray();
    db.deleteOne({ username, isDeleted: true });
    if (userExists.length > 0) {
        callback({
            message: 'User with this EmailId already exists',
            status: 400
        });
        return
    }

    switch (adminTypes) {
        case 0: // Super User
            // Only one Super User allowed
            const superUserExists = await db.find({
                type: 0,
                adminType: 'Super User',
                isDeleted: false
            }).toArray();
            if (superUserExists.length > 0) {
                callback({
                    message: 'A Super User already exists',
                    status: 400
                });
                return
            }
            if (!isInternalEmail(username)) {
                callback({
                    message: 'Super User must have within an Organization',
                    status: 400
                });
                return
            }
            break;

        case 1: // Power User
            if (!departments.toString()) {
                callback({
                    message: 'Departments must be provided for Power User',
                    status: 400
                });
                return
            }
            // Only one Power User per department
            const powerUserExists = await db.find({
                type: 1,
                'departments.name': departments.toString()
            }).toArray();
            console.log(powerUserExists);
            if (powerUserExists.length > 0) {
                callback({
                    message: `Power User for department ${departments} already exists.`,
                    status: 400
                });
                return
            }
            if (!isInternalEmail(username)) {
                callback({
                    message: 'Power User must be within an Organization',
                    status: 400
                });
                return
            }
            if (signature) {
                extraPayload['signurl'] = await uploadImageToAzure(name, signature, `sign_${Date.now()}.jpg`);
            } else {
                callback({
                    message: 'Signature must be Provide for Power User',
                    status: 400
                });
                return
            }
            break;

        case 2: // Field User
            if (!departments.toString()) {
                callback({
                    message: 'Departments must be provided for Field User',
                    status: 400
                });
                return
            }
            if (!isExternalEmail(username)) {
                callback({
                    message: 'Field User username must not be with @think-gas.com',
                    status: 400
                });
                return
            }
            let department
            if (departments) {
                let stringDep = departments.toString();
                department = await client.db("AGPTRIAL").collection("departments").findOne({ name: stringDep });
            }
            console.log(department);
            await client.db("AGPTRIAL").collection("activitylogs").insertOne({
                "formDescription": null,
                "version": null,
                "taskName": null,
                "taskId": null,
                "deviceModel": 'Web Application',
                "source": null,
                "formId": null,
                "username": username,
                UserName: username,
                deviceUUID: null,
                "adminname": null,
                "formName": null,
                "recordId": null,
                departmentId: department._id.toString() || null,
                activity: 'User Created',
                timestamp: new Date(),
                departmentName: departments.toString(),
                isDeleted: false
            });
            break;
            break;

        case 7: // Quality User
            if (signature) {
                extraPayload['signurl'] = await uploadImageToAzure(name, signature, `sign_${Date.now()}.jpg`);
            } else {
                callback({
                    message: `Signature must be provided for ${adminType}`,
                    status: 400
                });
                return
            }
            break;
        case 8: // Store User
            if (vendors) {
                var vendorId = await client.db("AGPTRIAL").collection('Vendors').findOne({ name: vendors, "departmentName": departments.toString() }, { projection: { _id: 1 } });
                extraPayload['vendor'] = {
                    _id: vendorId._id.toString(),
                    name: vendors
                };
            }
            // else {
            //     callback({
            //         message: `Vendors must be provided for Store User`,
            //         status: 400
            //     });
            //     return
            // }
            break;
        case 10: // Business User
            // if (!departments.toString()) {
            //     callback({
            //         message: 'Departments must be provided for Store and Business Users',
            //         status: 400
            //     });
            //     return
            // }
            if (signature) {
                extraPayload['signurl'] = await uploadImageToAzure(name, signature, `sign_${Date.now()}.jpg`);
            } else {
                callback({
                    message: `Signature must be provided for ${adminType}`,
                    status: 400
                });
                return
            }
            break;

        default:
            callback({
                message: 'Invalid adminType',
                status: 400
            });
            return
    }

    try {
        if (!isInternalEmail(username)) {
            let res;
            await ExternalUserCreation(req.data, function (response) {
                console.log(response);
                if (response.status !== 200) {
                    res = false;
                } else
                    res = true
            })
            if (!res) {
                callback({
                    status: 400,
                    message: "Something Went wrong"
                })
                return;
            }

        }

        let dept;
        if (departments && adminTypes !== 0 && adminType !== 'Corporate Quality User') {
            const departmentNames = Array.isArray(departments) ? departments : [departments];
            const departmentIds = await client.db("AGPTRIAL").collection('departments')
                .find({ name: { $in: departmentNames } }, { projection: { _id: 1, name: 1 } })
                .toArray();
            dept = departmentIds.map(department => ({
                _id: department._id,
                name: department.name
            }));
        } else {
            dept = [{ name: null }];
        }

        let fileUrl = '';
        if (imageurl && imageurl !== '') {
            fileUrl = await uploadImageToAzure(name, imageurl, `user_${Date.now()}.jpg`);
        }
        var payload = {
            username: username,
            name: name,
            lastname: lastname,
            phone: phone,
            adminType: adminType,
            departments: dept,
            imageurl: fileUrl,
            createdByMailID,
            createdBy,
            type: adminTypes,
            UserName: username,
            ...extraPayload
        }
        const documentToInsert = mergePayloadWithDefaults(payload);
        const result = await db.insertOne(documentToInsert);

        // Send username if internal user
        if (isInternalEmail(username)) {
            const subject = 'Welcome to the AGP System';
            const text = `Dear ${name} ${lastname},
            We are pleased to inform you that your account has been successfully created. You can now log in using your Outlook credentials.
            
            Should you encounter any issues or have any questions, please do not hesitate to contact our support team.
            
            Best regards,
            The Admin Team`;


            await sendEmail(username, subject, text);
        }

        // return result;
        callback({
            status: 200,
            message: 'User has been successfully inserted'
        })
        return;
    } catch (error) {
        const errorMessage = error?.response?.data || `Error creating the user: ${error}`;
        console.error('Error creating user:', errorMessage);

        callback({
            message: errorMessage,
            status: 500
        });
        return
    }

};

// UPDATE Handler
// this.on('UPDATE', 'Users', async (req) => 
async function UpdateUsers(req, callback) {
    const userEmail = req.params[0].username;
    const data = req.data;
    const {
        adminType,
        phone,
        name,
        lastname,
        imageurl,
        signature,
        departments,
        isDeleted,
        vendor
    } = data;

    // Fetch existing user
    // const existingUser = await SELECT.one.from(Users).where({ ID: req.data.ID });
    // if (!existingUser) {
    //     return req.reject(404, 'User not found');
    // }

    const existingUser = await db.findOne({ username: userEmail });
    if (!existingUser) {
        callback({
            message: 'User not found',
            status: 400
        });
        return
    }

    // Duplicate username check
    // if (username && username !== existingUser.username) {
    //     const userExists = await db.findOne({ username: username });
    //     if (userExists) {
    //         callback({
    //             message: 'User with this EmailId already exists',
    //             status: 400
    //         });
    //         return
    //     }
    // }

    // If adminType is being changed
    const adminTypes = await getUserType(adminType)
    console.log(adminTypes)
    // const effectiveAdminType =
    //     adminType !== undefined ? adminTypes : existingUser.type;
    const effectiveAdminType = existingUser.type ? existingUser.type : adminType !== undefined ? adminType : existingUser.type
    var extraPayload = {};

    switch (adminTypes) {
        case 0: // Super User
            const superUserExists = await db.findOne({ adminType: 0 });
            // if (superUserExists && superUserExists.username !== username) {
            //     return req.reject(400, 'A Super User already exists');
            // }
            if (userEmail && !isInternalEmail(userEmail)) {
                callback({
                    message: 'Super User must have an internal Email ending with @think-gas.com',
                    status: 400
                });
                return
            }
            if (signature) {
                extraPayload['signurl'] = await uploadImageToAzure(name, signature, `sign_${Date.now()}.jpg`);
            }
            break;

        case 1: // Power User
            if (userEmail && !isInternalEmail(userEmail)) {
                callback({
                    message: 'Power User must have an internal username ending with @think-gas.com',
                    status: 400
                });
                return
            }

            if (signature) {
                extraPayload['signurl'] = await uploadImageToAzure(name, signature, `sign_${Date.now()}.jpg`);
            }
            break;

        case 2: // Field User
            // if (userEmail && !isExternalEmail(userEmail)) {
            //     callback({
            //         message: 'Field User Email must not be within Organization Mail',
            //         status: 400
            //     });
            //     return
            // }
            // if (departments) {
            //     const departmentNames = Array.isArray(departments) ? departments : [departments];
            //     const departmentIds = await client.db("AGPTRIAL").collection('departments')
            //         .find({ name: { $in: departmentNames } }, { projection: { _id: 1, name: 1 } })
            //         .toArray();
            //     dept = departmentIds.map(department => ({
            //         _id: department._id,
            //         name: department.name
            //     }));
            //     extraPayload['departments']=dept
            // }
            let department
            if (departments) {
                let stringDep = departments.toString();
                department = await client.db("AGPTRIAL").collection("departments").findOne({ name: stringDep });
            }
            console.log(department);
            await client.db("AGPTRIAL").collection("activitylogs").insertOne({
                "formDescription": null,
                "version": null,
                "taskName": null,
                "taskId": null,
                "deviceModel": 'Web Application',
                "source": null,
                "formId": null,
                "username": userEmail,
                UserName: userEmail,
                deviceUUID: null,
                "adminname": null,
                "formName": null,
                "recordId": null,
                departmentId: department._id.toString() || null,
                activity: 'User Updated',
                timestamp: new Date(),
                departmentName: departments.toString(),
                isDeleted: false
            });
            break;

        case 7: // Quality User // Corporate Quality User

            if ((Array.isArray(departments) && departments.length > 0) && adminType === 'Corporate Quality User') {
                callback({
                    message: 'Corporate Quality User should not have a department',
                    status: 400
                });
                return
            }
            if (adminType === 'Corporate Quality User') {
                extraPayload['departments'] = [{
                    name: null
                }];
            }
            if (signature) {
                extraPayload['signurl'] = await uploadImageToAzure(name, signature, `sign_${Date.now()}.jpg`);
            }
            break;

        case 8: // Store User
            if (vendor && vendor === "") {
                extraPayload['vendor'] = null;
            } else {
                var vendorId = await client.db("AGPTRIAL").collection('Vendors').findOne({ name: vendor, "departmentName": departments?.toString() }, { projection: { _id: 1 } });
                if (vendorId) {
                    extraPayload['vendor'] = {
                        _id: vendorId._id.toString(),
                        name: vendor
                    };
                }
            }
        case 10: // Business User
            if (signature) {
                extraPayload['signurl'] = await uploadImageToAzure(name, signature, `sign_${Date.now()}.jpg`);
            }
            break
        default:
            callback({
                message: 'Invalid adminType',
                status: 400
            });
            return
    }

    // Proceed to update the user
    try {
        if (imageurl) {
            extraPayload['imageurl'] = await uploadImageToAzure(name, imageurl, `user_${Date.now()}.jpg`);
        }
        if (adminType !== 'Store User') {
            extraPayload['vendor'] = null;
        }


        if (departments) {
            let stringDep = departments.toString();
            // if (adminType === 'Power User' && existingUser.adminType !== adminType) {
            //     let PowerCheck = await client.db("AGPTRIAL").collection("Users").findOne({ adminType: 'Power User', "departments.name": departments.toString(), isDeleted: false });
            //     if (PowerCheck) {
            //         return callback({
            //             status: 400,
            //             message: 'Power User with this department already exists',
            //         });
            //     }
            // }
            let department = await client.db("AGPTRIAL").collection("departments").find({ name: stringDep }).toArray();
            extraPayload['departments'] = department.map(department => ({
                _id: department._id,
                name: department.name
            }));
        }

        // if (adminType !== existingUser.adminType) {
        //     if (adminType === 'Super User' || adminType === 'Power User') {
        //         let filter = { adminType: adminType };
        //         if (departments.length > 0) {
        //             filter['$or'] = [{ "departments.0.name": departments.toString() }, { "departments.name": departments.toString() }];
        //         }
        //         let admin = await client.db("AGPTRIAL").collection("Users").find({ ...filter, isDeleted: false }).toArray();
        //         if (admin.length > 0) {
        //             return callback({
        //                 status: 400,
        //                 message: `${adminType} with this ${departments.toString()} already exists`,
        //             });
        //         }
        //     }
        // }


        var payload = {
            name: name || existingUser.name,
            lastname: lastname || existingUser.lastname,
            phone: phone || existingUser.phone,
            adminType: adminType || existingUser.adminType,
            type: adminTypes,
            isDeleted: isDeleted || existingUser.isDeleted,
            ...extraPayload
        }
        if (!isInternalEmail(userEmail)) {
            let res;
            await ExternalUserUpdate(payload, userEmail, function (response) {
                if (response.status !== 200) {
                    res = false;
                } else
                    res = true
            })
            if (!res) {
                callback({
                    status: 400,
                    message: "Something Went wrong in IDP"
                })
                return;
            }

        }



        const result = await db.updateOne(
            { username: userEmail },
            { $set: payload }
        );
        const emailId = userEmail;

        if (isInternalEmail(emailId)) {
            const subject = 'Welcome to the AGP System';
            const text = `Dear ${name} ${lastname},
    
                        Your account has been Updated Successfully.Please Login using your Outlook.
    
                        Best regards,
                        Admin Team`;

            await sendEmail(emailId, subject, text);
        }

        // return result;
        callback({
            status: 200,
            message: 'User has been successfully Updated'
        })

        return result;
    } catch (error) {
        console.error('Error updating user:', error);
        callback({
            status: 400,
            message: 'An error occurred while updating the user'
        })
    }
};

// async function DeleteUser(req, callback) {
//     const existingUser = await SELECT.one.from(Users).where({ ID: req.data.ID });
//     if (!existingUser) {
//         return req.reject(404, 'User not found');
//     }

//     // Prevent deletion of Super User if it's the only one
//     if (existingUser.adminType === 0) {
//         return req.reject(400, 'Cannot delete the Super User');
//     }

//     try {
//         await DELETE.from(Users).where({ ID: req.data.ID });
//         return;
//     } catch (error) {
//         console.error('Error deleting user:', error);
//         return req.reject(500, 'An error occurred while deleting the user');
//     }
// };
// async function DeleteUser(userEmail, callback) {

//     // Find the user in the MongoDB collection using `findOne`
//     const existingUser = await client.db("AGPTRIAL").collection("Users").findOne({ username: userEmail });

//     // If the user is not found, return a 400 status with 'User not found' message
//     if (!existingUser) {
//         callback({
//             message: 'User not found',
//             status: 400
//         });
//         return;
//     }

//     // Prevent deletion of Super User (assuming adminType 0 is Super User)
//     if (existingUser.adminType === 0) {
//         callback({
//             message: 'Cannot delete the Super User',
//             status: 400
//         });
//         return;
//     }

//     try {
//         await client.db("AGPTRIAL").collection("Users").updateOne({ username: userEmail }, { $set: { isDeleted: true } });

//         callback({
//             message: 'User deleted successfully',
//             status: 200
//         });
//     } catch (error) {
//         console.error('Error deleting user:', error);
//         callback({
//             message: 'An error occurred while deleting the user',
//             status: 500
//         });
//     }
// }//uncomment if not working the new one

async function DeleteUser(userEmail, callback) {
    try {
        // Find the user in MongoDB
        const existingUser = await client.db("AGPTRIAL").collection("Users").findOne({ username: userEmail });

        // If the user is not found in MongoDB, return a 400 status with 'User not found' message
        if (!existingUser) {
            callback({
                message: 'User not found in MongoDB',
                status: 400
            });
            return;
        }

        // Prevent deletion of Super User (assuming adminType 0 is Super User)
        if (existingUser.adminType === "Super User") {
            callback({
                message: 'Cannot delete the Super User',
                status: 400
            });
            return;
        }

        // Mark the user as deleted in MongoDB
        await client.db("AGPTRIAL").collection("Users").updateOne({ username: userEmail }, { $set: { isDeleted: !existingUser.isDeleted } });

        // Set up basic authentication for the IDP API
        const base64Credentials = Buffer.from(`${IDP_USERNAME}:${IDP_PASSWORD}`, "utf-8").toString("base64");
        const headers = {
            Authorization: `Basic ${base64Credentials}`,
            "Content-Type": "application/scim+json",
        };

        // Check if user exists in IDP
        const idpResponse = await axios.get(
            `${IDP_ENDPOINT}/scim/Users?filter=emails.value eq "${userEmail}"`,
            { headers }
        );

        if (idpResponse.data.Resources && idpResponse.data.Resources.length > 0) {
            const userId = idpResponse.data.Resources[0].id;

            // Delete the user from IDP if found
            await axios.delete(`${IDP_ENDPOINT}/scim/Users/${userId}`, { headers });

            // Success response for deletion in both MongoDB and IDP
            callback({
                message: 'User deleted successfully from both MongoDB and IDP',
                status: 200
            });
        } else {
            let res;
            let payload = existingUser;
            payload['departments'] = [payload['departments.name']];
            await ExternalUserCreation(payload, function (response) {
                if (response.status !== 200) {
                    res = response;
                } else
                    res = response;
            })
            // User not found in IDP, but marked as deleted in MongoDB
            callback({
                message: res?.message || 'User marked as deleted in MongoDB, but not found in IDP',
                status: 200
            });
        }
    } catch (error) {
        console.error('Error deleting user:', error);
        callback({
            message: 'An error occurred while deleting the user',
            status: 500
        });
    }
}



async function ExternalUserCreation(data, callback) {
    const userData = {
        schemas: ["urn:ietf:params:scim:schemas:core:2.0:User"],
        userName: data.email,
        name: {
            givenName: data.name,
            familyName: data.lastname
        },
        emails: [{ value: data.username || "", type: "work", primary: true }],
        active: true,
        phoneNumbers: [{ value: data.phone, type: "mobile" }],
        "urn:sap:cloud:scim:schemas:extension:custom:2.0:User": {
            attributes: [
                {
                    name: "customAttribute1",
                    value: "Field User",
                },
                {
                    name: "customAttribute2",
                    value: (Array.isArray(data.departments) && data.departments.length > 0) ? data.departments.toString() : ""
                }
            ],
        },
    };

    const base64Credentials = Buffer.from(
        `${IDP_USERNAME}:${IDP_PASSWORD}`,
        "utf-8"
    ).toString("base64");
    const headers = {
        Authorization: `Basic ${base64Credentials}`,
        "Content-Type": "application/scim+json",
    };

    const response = await axios.post(
        `${IDP_ENDPOINT}/service/scim/Users`,
        userData,
        { headers }
    );

    callback({ status: 200, message: response })
    return

}

async function ExternalUserUpdate(data, userEmail, callback) {
    // console.log(data);
    const userName = userEmail;
    console.log(data);

    try {
        const userData = {
            schemas: ["urn:ietf:params:scim:schemas:core:2.0:User",
                "urn:sap:cloud:scim:schemas:extension:custom:2.0:User",
                "urn:ietf:params:scim:schemas:extension:sap:2.0:User"],
            userName: data.name,
            name: {
                givenName: data?.name || "",
                familyName: data?.lastname || ""
            },
            active: true,
            emails: [{ value: userEmail, type: "work", primary: true }],
            phoneNumbers: [{ value: data.phone, type: "mobile" }],
            "urn:ietf:params:scim:schemas:extension:sap:2.0:User": {
                mailVerified: true
            },
            // "urn:sap:cloud:scim:schemas:extension:custom:2.0:User": {
            //     attributes: [
            //         {
            //             name: "customAttribute1",
            //             value: data.adminType,
            //         },
            //         {
            //             name: "customAttribute2",
            //             value: (Array.isArray(data.departments) && data.departments.length > 0) ? ( data.departments[0]?.name || data.departments.name) : "",
            //         }
            //     ]
            // }
        };

        // Prepare headers for the IDP request
        const base64Credentials = Buffer.from(
            `${IDP_USERNAME}:${IDP_PASSWORD}`,
            "utf-8"
        ).toString("base64");
        const headers = {
            Authorization: `Basic ${base64Credentials}`,
            "Content-Type": "application/scim+json",
        };

        // Check if user exists in IDP
        const idpResponse = await axios.get(
            `${IDP_ENDPOINT}/scim/Users?filter=emails.value eq "${userEmail}"`,
            { headers }
        );

        if (idpResponse.data.Resources && idpResponse.data.Resources.length > 0) {
            const userId = idpResponse.data.Resources[0].id;
            const updateResponse = await axios.put(
                `${IDP_ENDPOINT}/scim/Users/${userId}`,
                userData,
                { headers }
            );
            console.log("User updated successfully in IDP:", updateResponse.data);
            callback({ status: 200, message: updateResponse })
            return
        } else {
            console.error("User not found in IDP");
            callback({ status: 200, message: "User not found in IDP" })
            return
        }



    } catch (err) {
        console.error("Error updating user:", err.message);
        // req.reject(500, "Failed to update user");
        callback({ status: 400, message: "Error Updating the User In IDP" })
        return
    }

}

async function GetVendorsAndAdmins(req, callback) {
    try {
        const query = {};
        const whereClause = req?.query?.SELECT?.where;

        // Parse CDS where clause
        if (whereClause) {
            for (let i = 0; i < whereClause.length; i++) {
                if (whereClause[i].ref) {
                    const field = whereClause[i].ref[0];
                    const operator = whereClause[i + 1];
                    const value = whereClause[i + 2]?.val;

                    if (operator === "=") {
                        query[field] = value;
                    }

                    i += 2;
                }
            }
        }

        const db = client.db("AGPTRIAL");

        // Case 1: All keys present - Get Vendors
        if (query['departmentName'] && query['AdminType'] && query['UserType']) {
            const result = await db.collection("Vendors").find({ departmentName: query['departmentName'], isDeleted: false }).toArray();

            return callback({
                status: 200,
                message: result.length > 0 ? "Success" : "No Vendors found",
                vendors: result
            });
        }

        // Case 2: Only department and user type present - Get Admins
        if (query['departmentName'] && query['UserType']) {
            const results = await GetAdminType(query['UserType'], query['departmentName']);
            return callback({
                status: 200,
                message: 'Success',
                admin: results
            });
        }

        if (query['admin'] && query['departmentName']) {
            let powerUserCheck = await client.db("AGPTRIAL").collection("Users").findOne({ "departments.name": query['departmentName'], adminType: "Power User" });
            if (powerUserCheck) {
                result = ["Quality User", "Corporate Quality User", "Business User", "Store User"];
            } else {
                result = ["Power User", "Quality User", "Corporate Quality User", "Business User", "Store User"];
            }
            return callback({
                status: 200,
                message: 'Success',
                admin: result
            });

        }

        // Default case - return all vendors and default admin list
        const vendors = await db.collection("Vendors").find({ isDeleted: false }).toArray();
        return callback({
            status: 200,
            message: 'Data Found',
            vendors,
            admin: [
                "Power User",
                "Quality User",
                "Corporate Quality User",
                "Business User",
                "Store User"
            ]
        });

    } catch (err) {
        console.error("Failed to fetch data from MongoDB", err);
        return callback({
            status: 200, // Use 500 if you want to indicate failure
            message: 'Data Found',
            vendors: [],
            admin: [
                "Power User",
                "Quality User",
                "Corporate Quality User",
                "Business User",
                "Store User"
            ]
        });
    }
}


async function GetAdminType(UserType, departmentName) {
    try {
        if (UserType === 1) {
            let powerUserCheck = await client.db("AGPTRIAL").collection("Users").findOne({ "departments.name": departmentName, adminType: "Power User", isDeleted: false });
            if (powerUserCheck) {
                return ["Quality User", "Corporate Quality User", "Business User", "Store User"];
            }
            return ["Power User", "Quality User", "Corporate Quality User", "Business User", "Store User"];
        }

        return ["Quality User", "Business User", "Corporate Quality User", "Store User", "Field User"];

    } catch (err) {
        switch (UserType) {
            case 1:
                return ["Power User", "Quality User", "Corporate Quality User", "Business User", "Store User"];
            case 2:
                return ["Quality User", "Business User", "Corporate Quality User", "Store User", "Field User"];
        }
    }

}


module.exports = {
    UserCreation: UserCreation,
    UpdateUsers: UpdateUsers,
    DeleteUser: DeleteUser,
    GetVendorsAndAdmins: GetVendorsAndAdmins
}
