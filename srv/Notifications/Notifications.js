

const { ObjectId } = require("bson");
const admin = require("firebase-admin");
const { connectToDB } = require("../Env/envFiles.js");
const { version } = require("mongoose");


async function sendNotification(req, db, data, notificationData, title, message, typeOfNotify) {
    try {
        let query = { isDeleted: false };
        console.log(new Date().toISOString());


        if (typeOfNotify) {
            let user = await db.collection("devicemanagement")
                .find({ requestedUser: data.submittedBy })
                .toArray();

            if (user.length > 0) {
                query['requestedUser'] = data.submittedBy;
            } else {
                try {
                    let email = req.user.id;
                    // email =  "amiyapradhan1999@gmail.com";
                    query['requestedUser'] = email;
                } catch (err) {
                    console.log("User Not Found in Notifications", err);
                }
            }
        } else {
            query['departmentName'] = data.departmentName;
        }


        const devices = await db.collection("devicemanagement")
            .find(query)
            .toArray();

        const fcmTokens = devices
            .map((device) => device.fcmKey)
            .filter((fcmKey) => fcmKey);

        await db.collection("notifications")
            .insertOne(notificationData);

        const pushNotificationPromises = fcmTokens.map(fcmToken =>
            sendPushNotification(
                fcmToken,
                title,
                message
            )
        );

        await Promise.all(pushNotificationPromises);

        console.log("Notifications sent successfully", new Date().toISOString());


        return true;

    } catch (error) {
        // console.error("Error during notification process:", error);
        return null;
    }
}


async function sendPushNotification(fcmToken, title, actionType) {
    const message = {
        notification: {
            title: title,
            body: actionType,
        },
        token: fcmToken,
    };

    try {
        const response = await admin.messaging().send(message);
        console.log("Push notification sent successfully:", response);
    } catch (error) {
        // console.error("Error sending push notification:", error);
    }
}

async function subscribeUsersToProjectTopic(projectId) {
    try {

        const db = await connectToDB();
        const project = await db.collection('Projects').findOne({ _id: ObjectId.createFromHexString(projectId) });

        const userEmails = [];
        for (let user of project.users) {
            let email = '';
            if (user._id) {
                const userData = await db.collection('Users').findOne({ _id: ObjectId.createFromHexString(user._id) });
                email = userData?.username;
            } else {
                email = user.UserName;
            }
            if (email)
                userEmails.push(email);
        }

        const fcmTokens = [];
        const tokensToSubscribe = []
        // for (let email of userEmails) {
        //     const device = await db.collection('devicemanagement').findOne({ requestedUser: email });
        //     if (device && device.fcmKey) {
        //         fcmTokens.push(device.fcmKey);
        //         tokensToSubscribe.push({ fcmToken: device.fcmKey, alias: email });

        //     }
        // }

        for (let email of userEmails) {
            const devices = await db.collection('devicemanagement').find({ requestedUser: email, status: "Approved" }).toArray();

            for (let device of devices) {
                if (device.fcmKey) {
                    fcmTokens.push(device.fcmKey);
                    tokensToSubscribe.push({ fcmToken: device.fcmKey, alias: email });
                }
            }
        }


        if (fcmTokens.length > 0) {
            const topic = project._id.toString();
            await admin.messaging().subscribeToTopic(fcmTokens, topic);

            const topicDoc = await db.collection("topics").findOne({ topic });

            if (!topicDoc) {
                const newTokens = tokensToSubscribe.map(({ fcmToken, alias }) => ({
                    fcmToken,
                    alias,
                    version: 1,
                }));
                await db.collection("topics").insertOne({
                    topic,
                    tokens: newTokens,
                });
            } else {
                for (const { fcmToken, alias } of tokensToSubscribe) {
                    const existingToken = topicDoc.tokens.find(t => t.fcmToken === fcmToken);

                    if (!existingToken) {
                        await db.collection("topics").updateOne(
                            { topic },
                            {
                                $push: {
                                    tokens: { fcmToken, alias, version: 1 },
                                },
                            }
                        );
                    } else if (existingToken.alias !== alias) {
                        await db.collection("topics").updateOne(
                            { topic, "tokens.fcmToken": fcmToken },
                            {
                                $set: { "tokens.$.alias": alias },
                                $inc: { "tokens.$.version": 1 },
                            }
                        );
                    }
                }
            }

        } else {
            console.log("No FCM tokens found for the users.");
        }
    } catch (err) {
        console.error('Error subscribing users to topic:', err);
    }
}


// const subscribeUsersToProjects = async (userId, useremail, departmentName) => {
//     let projectIds = [];
//     let tokensByTopic = {};
//     const db = await connectToDB();

//     const projects = await db.collection('Projects').find({ departmentName: departmentName }).toArray();

//     for (let project of projects) {
//         for (let user of project.users) {
//             let email = '';

//             if (user._id) {
//                 const userData = await db.collection('Users').findOne({ _id: ObjectId.createFromHexString(user?._id?.toString()) });
//                 email = userData?.username;
//             } else {
//                 email = user.UserName;
//             }

//             if (email && (user._id == userId || user.UserName == useremail)) {
//                 projectIds.push(project._id);

//                 const devices = await db.collection('devicemanagement').find({ requestedUser: email, status: "Approved" }).toArray();

//                 for (let device of devices) {
//                     if (device.fcmKey) {
//                         const topic = project._id.toString();
//                         if (!tokensByTopic[topic]) {
//                             tokensByTopic[topic] = [];
//                         }

//                         tokensByTopic[topic].push({ fcmToken: device.fcmKey, alias: email });


//                     }
//                 }
//             }
//         }
//     }

//     // Return projectIds and tokensToSubscribe (for further action like FCM subscription)
//     return { projectIds, tokensByTopic };
// };


const subscribeUsersToProjects = async (userId, useremail, departmentName) => {
    const db = await connectToDB();

    const pipeline = [
        {
            $match: { departmentName: departmentName }
        },
        {
            $unwind: "$users"
        },
        {
            $lookup: {
                from: "Users",
                localField: "users._id",
                foreignField: "_id",
                as: "userData"
            }
        },
        {
            $addFields: {
                email: { $ifNull: [{ $arrayElemAt: ["$userData.username", 0] }, "$users.UserName"] }
            }
        },
        {
            $match: {
                $or: [
                    { "users._id": ObjectId.createFromHexString(userId) },
                    { "users.UserName": useremail }
                ]
            }
        },
        {
            $lookup: {
                from: "devicemanagement",
                localField: "email",
                foreignField: "requestedUser",
                as: "devices"
            }
        },
        {
            $addFields: {
                devices: {
                    $filter: {
                        input: "$devices",
                        as: "device",
                        cond: { $eq: ["$$device.status", "Approved"] }
                    }
                }
            }
        },
        {
            $addFields: {
                fcmKeys: {
                    $map: {
                        input: "$devices",
                        as: "device",
                        in: "$$device.fcmKey"
                    }
                }
            }
        },
        {
            $group: {
                _id: "$_id",
                projectIds: { $first: "$_id" },
                fcmKeys: { $push: { fcmToken: { $arrayElemAt: ["$fcmKeys", 0] }, alias: "$email" } }
            }
        }
    ];

    const results = await db.collection('Projects').aggregate(pipeline).toArray();
    let tokensByTopic = {};

    // Process the results to group by topic
    for (let result of results) {
        const topic = result.projectIds.toString();
        if (!tokensByTopic[topic]) {
            tokensByTopic[topic] = [];
        }

        result.fcmKeys.forEach(device => {
            if (device.fcmToken) {
                tokensByTopic[topic].push(device);
            }
        });
    }

    for (let topic in tokensByTopic) {
        const fcmTokens = tokensByTopic[topic].map(device => device.fcmToken);
        const tokensToSubscribe = tokensByTopic[topic];
        const topicDoc = await db.collection("topics").findOne({ topic });

        try {
            if (!topicDoc) {
                const newTokens = tokensToSubscribe.map(({ fcmToken, alias }) => ({
                    fcmToken,
                    alias,
                    version: 1,
                }));
                await db.collection("topics").insertOne({
                    topic,
                    tokens: newTokens,
                });
            } else {
                for (const { fcmToken, alias } of tokensToSubscribe) {
                    const existingToken = topicDoc.tokens.find(t => t.fcmToken === fcmToken);

                    if (!existingToken) {
                        await db.collection("topics").updateOne(
                            { topic },
                            {
                                $push: {
                                    tokens: { fcmToken, alias, version: 1 },
                                },
                            }
                        );
                    } else if (existingToken.alias !== alias) {
                        await db.collection("topics").updateOne(
                            { topic, "tokens.fcmToken": fcmToken },
                            {
                                $set: { "tokens.$.alias": alias },
                                $inc: { "tokens.$.version": 1 },
                            }
                        );
                    }
                }
            }
            admin.messaging().subscribeToTopic(fcmTokens, topic);
            console.log(`Successfully subscribed ${fcmTokens.length} tokens to topic: ${topic}`);
        } catch (error) {
            console.error(`Error subscribing tokens to topic ${topic}:`, error);
        }
    }

    // Return projectIds and tokensByTopic (for further action like FCM subscription)
    return { projectIds: results.map(res => res.projectIds?.toString()), tokensByTopic };
};



const UnsubscribeUsersToProjects = async (userId, useremail, departmentName) => {
    const db = await connectToDB();

    const pipeline = [
        {
            $match: { departmentName: departmentName }
        },
        {
            $unwind: "$users"
        },
        {
            $lookup: {
                from: "Users",
                localField: "users._id",
                foreignField: "_id",
                as: "userData"
            }
        },
        {
            $addFields: {
                email: { $ifNull: [{ $arrayElemAt: ["$userData.username", 0] }, "$users.UserName"] }
            }
        },
        {
            $match: {
                $or: [
                    { "users._id": ObjectId.createFromHexString(userId) },
                    { "users.UserName": useremail }
                ]
            }
        },
        {
            $lookup: {
                from: "devicemanagement",
                localField: "email",
                foreignField: "requestedUser",
                as: "devices"
            }
        },
        {
            $addFields: {
                devices: {
                    $filter: {
                        input: "$devices",
                        as: "device",
                        cond: { $eq: ["$$device.status", "Approved"] }
                    }
                }
            }
        },
        {
            $addFields: {
                fcmKeys: {
                    $map: {
                        input: "$devices",
                        as: "device",
                        in: "$$device.fcmKey"
                    }
                }
            }
        },
        {
            $group: {
                _id: "$_id",
                projectIds: { $first: "$_id" },
                fcmKeys: { $push: { fcmToken: { $arrayElemAt: ["$fcmKeys", 0] }, alias: "$email" } }
            }
        }
    ];

    const results = await db.collection('Projects').aggregate(pipeline).toArray();
    let tokensByTopic = {};

    // Process the results to group by topic
    for (let result of results) {
        const topic = result.projectIds.toString();
        if (!tokensByTopic[topic]) {
            tokensByTopic[topic] = [];
        }

        result.fcmKeys.forEach(device => {
            if (device.fcmToken) {
                tokensByTopic[topic].push(device);
            }
        });
    }

    for (let topic in tokensByTopic) {
        const fcmTokens = tokensByTopic[topic].map(device => device.fcmToken);

        try {
            admin.messaging().unsubscribeFromTopic(fcmTokens, topic);
            db.collection("topics").updateOne(
                { topic },
                {
                    $pull: {
                        tokens: {
                            fcmToken: { $in: fcmTokens }
                        }
                    }
                }
            );
            console.log(`Successfully unsubscribed ${fcmTokens.length} tokens to topic: ${topic}`);
        } catch (error) {
            console.error(`Error subscribing tokens to topic ${topic}:`, error);
        }
    }

    // Return projectIds and tokensByTopic (for further action like FCM subscription)
    return { projectIds: results.map(res => res.projectIds?.toString()), tokensByTopic };
};




async function sendNotificationToTopic(topicName, title, body, data = {},fcmTokenToExclude) {
    topicName = topicName.toString();
    try {
        let datas = {
            ...data,
        }
        if (fcmTokenToExclude) {
            datas.excludeToken = fcmTokenToExclude
        }

        const message = {
            notification: { title, body },
            topic: topicName,
            data: datas,

        };
        console.log(new Date().toISOString());

        admin.messaging().send(message);
        console.log(new Date().toISOString());
    } catch (e) {
        console.log(e)
        const message = {
            notification: { title, body },
            topic: topicName,
            data
        };
        console.log(new Date().toISOString());

        admin.messaging().send(message);
        console.log(new Date().toISOString());
    }
}

async function unsubscribeTokenFromAllTopics(fcmToken = [], topic) {
    try {

        const db = await connectToDB();
        await admin.messaging().unsubscribeFromTopic(fcmToken, topic);
        await db.collection("topics").updateOne(
            { topic },
            {
                $pull: {
                    tokens: {
                        fcmToken: { $in: fcmToken }
                    }
                }
            }
        );
        console.log(`Unsubscribed ${fcmToken} from ${topic}`);
    } catch (err) {
        console.error(`Error unsubscribing from ${topic}:`, err.message);
    }
}

async function AssignUsersToTopic(departmentId, email) {

    const db = await connectToDB();

    console.log(new Date().toISOString());

    const userDoc = await db.collection('Users').findOne({ username: email });
    const userId = userDoc?._id;
    if (!userDoc) return [];

    const device = await db.collection('devicemanagement').find({ $or: [{ requestedUser: email }, { userId }] }).toArray();

    let projects = await db.collection('Projects').aggregate([
        {
            $match: {
                departmentId: ObjectId.createFromHexString(departmentId)
            }
        },
        {
            $match: {
                departmentId: ObjectId.createFromHexString(departmentId),
                $or: [
                    {
                        users: {
                            $elemMatch: {
                                _id: userId.toString()
                            }
                        }
                    },
                    {
                        users: {
                            $elemMatch: {
                                UserName: email
                            }
                        }
                    }
                ]
            }
        },
        {
            $project: {
                _id: 1,
                topic: "$_id"
            }
        }
    ]).toArray();

    let fcmKey = device.map(fcmKey => fcmKey.fcmKey);
    projects = projects.map(project => {
        return project.topic.toString();
    });
    console.log(projects);
    const topicCollection = db.collection("topics");
    console.log(new Date().toISOString());
    for (const project of projects) {
        const topic = project;
        try {
            const response = await admin.messaging().subscribeToTopic(fcmKey, topic);
            const topicDoc = await topicCollection.findOne({ topic });

            if (!topicDoc) {
                const tokensToInsert = fcmKey.map(token => ({
                    fcmToken: token,
                    version: 1
                }));
                await topicCollection.insertOne({
                    topic,
                    tokens: tokensToInsert
                });
            } else {
                for (const token of fcmKey) {
                    const existing = topicDoc.tokens.find(t => t.fcmToken === token);

                    if (!existing) {
                        await topicCollection.updateOne(
                            { topic },
                            { $push: { tokens: { fcmToken: token, version: 1 } } }
                        );
                    } else {
                        const index = topicDoc.tokens.findIndex(t => t.fcmToken === token);
                        const path = `tokens.${index}.version`;

                        await topicCollection.updateOne(
                            { topic },
                            {
                                $inc: { [path]: 1 }
                            }
                        );
                    }
                }
            }
            console.log(`Subscribed ${fcmKey.length} tokens to topic "${topic}":`, response.successCount);
        } catch (err) {
            console.error(`Error subscribing to topic "${topic}":`, err.message);
        }
    }
    // return {projects,fcmKey};


    console.log(new Date().toISOString());


}





module.exports = {
    sendNotification,
    subscribeUsersToProjectTopic,
    sendNotificationToTopic,
    unsubscribeTokenFromAllTopics,
    AssignUsersToTopic,
    subscribeUsersToProjects,
    UnsubscribeUsersToProjects
}