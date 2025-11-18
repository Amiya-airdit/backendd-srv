const { MongoClient } = require("mongodb");
const { ObjectId } = require('bson');
const mongodb = require('mongodb');
const indianTime = require("../IndianTime/IndianTime.js");
// const uri = "mongodb://Amiya:Amiya1999@74.225.222.62:27017/";
const uri = "mongodb+srv://azure:omJdbFpGU5RJBqQm@cluster1.qbami.mongodb.net/?retryWrites=true&w=majority&appName=Cluster1";
let client = new MongoClient(uri, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

var communFunction = require('../ExcelDownload/commonFunction/commonPdfFunction')

var commonFun = require("../ExcelDownload/commonFunction/commonFunction")

async function releasePipe(body, callback) {
  console.log("Starting releasePipe process...");

  // Ensure you have these fields passed in your `body`
  let recordId = ObjectId.createFromHexString(body.steelPipeId);
  let projectId = ObjectId.createFromHexString(body.projectId);
  let departmentName = body.departmentName;

  // NOTE: If your `client` is already connected globally, you can remove this line.
  await client.connect();

  const db = client.db("AGPTRIAL");
  const steelPipeCollection = db.collection("SteelPipe");

  // ---------------------------------------------------------------------------
  // 1. Define helper functions (inline for demonstration)
  // ---------------------------------------------------------------------------

  // (A) Get all FCM tokens for a department
  async function getDepartmentFcmTokens(deptName) {
    try {
      const devices = await db
        .collection("devicemanagement")
        .find({ departmentName: deptName, isDeleted: false })
        .toArray();

      // Extract the fcmKey from each device (if it exists)
      return devices.map((device) => device.fcmKey).filter(Boolean);
    } catch (err) {
      console.error("Error fetching department FCM tokens:", err.message);
      return [];
    }
  }

  // (B) Insert a notification document into 'notifications'
  async function insertNotification(notificationData) {
    try {
      await db.collection("notifications").insertOne(notificationData);
    } catch (err) {
      console.error("Error inserting notification:", err.message);
    }
  }

  // (C) Send push notification (placeholder function for demonstration)
  // Replace the inside with actual FCM / push notification logic as needed
  async function sendPushNotification(fcmToken, title, body) {
    console.log(
      "Sending push notification ->",
      "\nToken:",
      fcmToken,
      "\nTitle:",
      title,
      "\nBody:",
      body
    );

    // Example: If using Firebase Admin SDK:
    // await admin.messaging().send({
    //   token: fcmToken,
    //   notification: { title, body },
    // });
  }

  // ---------------------------------------------------------------------------
  // 2. Main logic for "releasePipe"
  // ---------------------------------------------------------------------------

  try {
    const pipeData = await steelPipeCollection.findOne({ _id: recordId });
    if (!pipeData) {
      // If pipe not found, return 204
      callback({ status: 204, message: "Pipe Not Found." });
      return; // Exit early
    }

    let pipeNo = pipeData["Pipe No"];

    // Step A: Clear weld data
    clearPipeDataInWelds(pipeNo, projectId, function (err2, res2, weldRecIds) {
      if (!res2) {
        callback({
          message: "Something went wrong in clearPipeDataInWelds .Please try again.",
          status: 500
        });
        return; // Stop further processing
      }

      // Step B: Clear stringing data
      clearStringingData(pipeData, recordId, projectId, function (err3, res3) {
        if (!res3) {
          callback({
            message: "Something went wrong in clearStringingData .Please try again.",
            status: 500
          });
          return; // Stop further processing
        }

        // Step C: Clear Geo data
        clearingGeoData(recordId, projectId, function () {
          // Step D: Update pipe record
          updatePipeRecord(pipeData, recordId, projectId, async function (
            err4,
            res4
          ) {
            if (!res4) {
              callback({
                message: "Something went wrong in updatePipeRecord .Please try again.",
                status: 500
              });
              return; // Stop further processing
            }

            // Step E: Update Weld QC status
            updateWeldQcStatus(weldRecIds, projectId, pipeNo, async function (
              err5,
              res5
            ) {
              // At this point, the pipe is fully "released",
              // so we handle notifications.

              if (err5) {
                callback({
                  message: "Something went wrong in updateWeldQcStatus .Please try again.",
                  status: 500
                });
                return;
              }

              // ---------------------------------------------------------------------
              // 3. Notification & Push
              // ---------------------------------------------------------------------

              // (1) Prepare your notification data
              const notificationData = {
                assignmentName: "PipeRelease",
                assignmentId: pipeNo, // or steelPipeId if preferred
                projectId: projectId,      // If you have a project name, fetch or pass it here
                actionType: `Pipe ${pipeNo} has been Converted from the project store`,
                status: true,
                createdTime: new Date(),
                releasedPipeNo: pipeNo, // Additional field if you want to store it
              };

              // (2) Insert notification into 'notifications' collection
              await insertNotification(notificationData);

              // (3) Fetch the FCM tokens for the department
              const fcmTokens = await getDepartmentFcmTokens(departmentName);

              // (4) Send push notifications
              // for (const fcmToken of fcmTokens) {
              //   await sendPushNotification(
              //     fcmToken,
              //     "Pipe Released",
              //     `Pipe ${pipeNo} has been released from the project store`
              //   );
              // }
              
              console.log("Pushing the notifications", new Date().toISOString());
              const pushNotificationPromises = fcmTokens.map(fcmToken =>
                sendPushNotification(
                  fcmToken,
                  "Pipe Released",
                  `Pipe ${pipeNo} has been released from the project store`
                )
              );
              await Promise.all(pushNotificationPromises);
              console.log("Notifications sent successfully", new Date().toISOString());

              // (5) Finally, return success callback
              callback({
                status: 200,
                message: "Pipe Successfully Released back to Project store",
              });
            });
          });
        });
      });
    });
  } catch (err) {
    console.error("Error in releasePipe:", err.message);
    // Return some error to the callback
    callback({ status: 500, message: "Error releasing the pipe." });
  }
}

const dbName = 'AGPTRIAL';
const weldsCollection = 'SteelWelding';
const logsCollection = 'recordLogs';
async function updateWeldQcStatus(weldIds, projectId, pipeNo, callback) {

  try {

    const db = client.db(dbName);
    const qcworkflows = db.collection('QCWorkflows');

    const date = new Date().toISOString();

    for (const weldId of weldIds) {
      await qcworkflows.insertOne({
        "recordId": weldId,
        "projectId": projectId,
        "reviewer": "Super User",
        "comments": `Pipe ${pipeNo} Released back to store`,
        "signurl": "",
        "Status": "Resubmitted",
        "engineerRectificationSteps": null,
        "qualityRejection": null,
        "dataRejection": null,
        "reviewedDate": date,
      });
    }

    callback(null);
  } catch (err) {
    console.error('Error updating weld QC status:', err);
    callback(err);
  }
}


async function clearPipeDataInWelds(pipeNo, projectId, callback) {
  const client = new MongoClient(uri);
  const date = new Date().toISOString();
  let weldRecIds = [];

  try {
    // Connect to MongoDB
    await client.connect();

    const db = client.db(dbName);
    const welds = db.collection(weldsCollection);
    const recordLogs = db.collection(logsCollection);

    // First update for Upstream
    const updateUpstream = await welds.findOneAndUpdate(
      { "Pipe No 1(Upstream)": pipeNo, "projectId": projectId, "displayName.Upstream": pipeNo },
      {
        $set: {
          "Pipe No 1(Upstream)": "",
          "lastUpdatedDate": date,
          "displayName.$.Upstream": "",
          "upstreamFormId": null,
          "QA/QC Status": "QC Pending",
          "lastUpdatedBy": "Super User"
        }
      },
      { returnDocument: 'after' }
    );
    console.log(updateUpstream + "up");
    if (updateUpstream) {
      weldRecIds.push(updateUpstream._id);
      const weldLog = {
        "projectId": projectId,
        "recordId": updateUpstream._id,
        "formId": commonFun.forms.Welding.formId,
        "assetNumber": updateUpstream[commonFun.weldWidgetIds.weldJointNumber],
        "formName": commonFun.forms.Welding.formName,
        "transactionType": "Update",
        "transactionStatus": "success",
        "transactionTime": indianTime?.getIndiaDateTimeString() || new Date(),
        "comments": `${pipeNo} is released back to project store`
      };

      // Insert the log
      await recordLogs.insertOne(weldLog);

      // Next update for Downstream
      const updateDownstream = await welds.findOneAndUpdate(
        { "Pipe No 2(Downstream)": pipeNo, "projectId": projectId, "displayName.Downstream": pipeNo },
        {
          $set: {
            "Pipe No 2(Downstream)": "",
            "lastUpdatedDate": date,
            "displayName.$.Downstream": "",
            "downstreamFormId": null,
            "QA/QC Status": "QC Pending",
            "lastUpdatedBy": "Super User"
          }
        },
        { returnDocument: 'after' }
      );

      if (updateDownstream) {
        weldRecIds.push(updateDownstream._id);
        const weldLog1 = {
          "projectId": projectId,
          "recordId": updateDownstream._id,
          "formId": commonFun.forms.Welding.formId,
          "assetNumber": updateDownstream[commonFun.weldWidgetIds.weldJointNumber],
          "formName": commonFun.forms.Welding.formName,
          "transactionType": "Update",
          "transactionStatus": "success",
          "transactionTime": date,
          "comments": `${pipeNo} is released back to project store`
        };

        // Insert the log for downstream
        await recordLogs.insertOne(weldLog1);
        callback(false, true, weldRecIds);
      } else {
        callback(false, true, weldRecIds);
      }
    } else {
      // If no upstream found, check and update downstream
      const updateDownstreamOnly = await welds.findOneAndUpdate(
        { "Pipe No 2(Downstream)": pipeNo, "projectId": projectId, "displayName.Downstream": pipeNo },
        {
          $set: {
            "Pipe No 2(Downstream)": "",
            "lastUpdatedDate": date,
            "displayName.$.Downstream": "",
            "downstreamFormId": null,
            "QA/QC Status": "QC Pending",
            "lastUpdatedBy": "Super User"
          }
        },
        { returnDocument: 'after' }
      );

      if (updateDownstreamOnly) {
        weldRecIds.push(updateDownstreamOnly._id);
        const weldLogOnly = {
          "projectId": projectId,
          "recordId": updateDownstreamOnly._id,
          "formId": commonFun.forms.Welding.formId,
          "assetNumber": updateDownstreamOnly[commonFun.weldWidgetIds.weldJointNumber],
          "formName": commonFun.forms.Welding.formName,
          "transactionType": "Update",
          "transactionStatus": "success",
          "transactionTime": date,
          "comments": `${pipeNo} is released back to project store`
        };

        // Insert the log for downstream
        await recordLogs.insertOne(weldLogOnly);
        callback(false, true, weldRecIds);
      } else {
        callback(false, true, weldRecIds);
      }
    }
  } catch (err) {
    console.error("Error during the clearPipeDataInWelds operation:", err);
    callback(true, false, weldRecIds);
  }
}


async function updatePipeRecord(pipeData, recordId, projectId, callback) {
  const dbName = 'AGPTRIAL';
  const pipesCollectionName = 'SteelPipe';
  const logsCollectionName = 'recordLogs';
  const workflowsCollectionName = 'QCWorkflows';

  const date = new Date();
  const date1 = new Date().toISOString();

  try {
    const db = client.db(dbName);
    const pipes = db.collection(pipesCollectionName);
    var recordLogs = db.collection(logsCollectionName);
    const qcworkflows = db.collection(workflowsCollectionName);

    // Prepare updated fields
    const updatedFields = {
      "Status": "Issued",
      "Stringing Date": null,
      "Stringing": null,
      "geoData": null,
      "upstreamWeld": null,
      "downstreamWeld": null,
      "QA/QC Status": "QC Pending",
      "displayName": [],
      "lastConsumedDate": date
    };

    // Update the pipe record
    const updateResult = await pipes.findOneAndUpdate(
      { _id: recordId },
      { $set: updatedFields },
      { returnDocument: 'after' }
    );

    // Prepare the log entry
    const pipelog = {
      "projectId": ObjectId.createFromHexString(projectId.toString()),
      "recordId": ObjectId.createFromHexString(recordId.toString()),
      "formId": ObjectId.createFromHexString(pipeData["formId"]?.toString()),
      "assetNumber": pipeData["Pipe No"],
      "formName": commonFun.forms.Pipe.formName,
      "transactionType": "Released",
      "transactionStatus": updateResult ? "success" : "failure",
      "transactionTime": date1,
      "comments": `${pipeData["Pipe No"]} is released back to project store`
    };

    // Insert the log entry
    await recordLogs.insertOne(pipelog);

    if (updateResult) {
      // Delete the corresponding workflow record
      await qcworkflows.deleteOne({ "recordId": recordId });
      callback(null, true);
    } else {
      callback(true, false);
    }
  } catch (err) {
    console.error("Error in updatePipeRecord:", err);

    // Update log entry with failure status in case of error
    const pipelog = {
      "projectId": projectId,
      "recordId": recordId,
      "formId": commonFun.forms.Pipe.formId,
      "assetNumber": pipeData["Pipe No"],
      "formName": commonFun.forms.Pipe.formName,
      "transactionType": "Released",
      "transactionStatus": "failure",
      "transactionTime": date1,
      "comments": `${pipeData["Pipe No"]} is released back to project store`
    };
    await recordLogs.insertOne(pipelog);
    callback(true, false);
  }
}



async function clearStringingData(pipeData, recordId, projectId, callback) {
  let date = new Date().toISOString();

  try {
    const db = client.db("AGPTRIAL");

    const collection = db.collection('ActivityStringing'); // Assuming formId is used as the collection name
    const recordLogs = db.collection('recordLogs'); // Collection for logs

    // Delete the document based on pipe number and project ID
    const result = await collection.deleteOne({ "Id_7664913491": pipeData["Pipe No"], "projectId": projectId });

    // Prepare the log entry
    let strlog = {
      "projectId": ObjectId.createFromHexString(projectId.toString()),
      "recordId": ObjectId.createFromHexString(recordId.toString()),
      "formId": ObjectId.createFromHexString("85250dab0000000000000000"),
      "assetNumber": pipeData["Pipe No"],
      "formName": commonFun.forms.Stringing.formName,
      "transactionType": "Delete",
      "transactionStatus": result.deletedCount > 0 ? "success" : "failure",
      "transactionTime": date,
      "comments": `Stringing activity is deleted for ${pipeData["Pipe No"]}`
    };

    // Insert log entry
    await recordLogs.insertOne(strlog);

    // Callback with success or failure based on delete result
    callback(null, result.deletedCount > 0);
  } catch (err) {
    console.error("Error in clearStringingData:", err);
    // Update log entry with failure status in case of error
    strlog["transactionStatus"] = "failure";
    await recordLogs.insertOne(strlog);
    callback(true, false);
  }
}


// async function clearingStartandEndPoints(pipeNo, projectId, callback) {
//     // Database and collection names
//     const dbName = 'AGPTRIAL';
//     const upstreamsCollection = 'Upstreams'; // Replace with your upstreams collection name
//     const downstreamsCollection = 'Downstreams'; 


//     try {

//         const db = client.db(dbName);
//         const upstreams = db.collection(upstreamsCollection);
//         const downstreams = db.collection(downstreamsCollection);

//         // Delete from the upstreams collection
//         await upstreams.deleteOne({ "Downstream Pipe": pipeNo, "projectId": projectId });

//         // Delete from the downstreams collection
//         await downstreams.deleteOne({ "Upstream Pipe": pipeNo, "projectId": projectId });

//         // Callback after deletions
//         callback(null); // Indicate success with no error
//     } catch (err) {
//         console.error("Error during the clearing of start and end points:", err);
//         callback(err); // Pass the error to the callback
//     }
// }




async function clearingGeoData(recordId, projectId, callback) {

  try {
    const db = client.db("AGPTRIAL");
    const assetNetworks = db.collection('assetnetworks'); // Collection for asset networks

    // Delete query using recordId and projectId
    const deleteQuery = {
      "properties.recordId": recordId,
      "properties.projectId": projectId
    };

    // Execute the delete operation
    const result = await assetNetworks.deleteOne(deleteQuery);

    // Callback with operation status
    if (result.deletedCount > 0) {
      console.log("Geo data deleted successfully");
      callback(null, true);
    } else {
      console.log("No matching geo data found");
      callback(null, false);
    }
  } catch (err) {
    console.error("Error in clearingGeoData:", err);
    callback(err, false);
  }
}


module.exports = {
  releasePipe: releasePipe
}