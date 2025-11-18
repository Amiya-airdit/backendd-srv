var commonFunc = require("../ExcelDownload/commonFunction/commonFunction")
const { MongoClient } = require("mongodb");
const { ObjectId } = require('bson');
const dbData = require('./ActivityRecords');
const { messages } = require("../PdfDownload/Mainfiles/form");
// const uri = "mongodb://Amiya:Amiya1999@74.225.222.62:27017/";
const uri = "mongodb+srv://azure:omJdbFpGU5RJBqQm@cluster1.qbami.mongodb.net/?retryWrites=true&w=majority&appName=Cluster1";
client = new MongoClient(uri, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
});
const moment = require("moment");
const db = client.db("AGPTRIAL");
const connectionString = "DefaultEndpointsProtocol=https;AccountName=agpcgpdevqa;AccountKey=QJlMO+so0Wm4Dbgt8L4UWFEfMNS4ZBA/zaAQ76S9IT+08VTppAaBYgiQfvBNNxffyy245TgA4+p7+AStyxcpeQ==;EndpointSuffix=core.windows.net";
const containerName = "qam-files";
const { BlobServiceClient, BlockBlobClient } = require("@azure/storage-blob");

// async function uploadImageToAzure(username, imageurl, imagefilename) {
//     const blobServiceClient =
//         BlobServiceClient.fromConnectionString(connectionString);
//     const containerClient = blobServiceClient.getContainerClient(containerName);
//     const uniqueFilePath = `${username}_${imagefilename}`;
//     const blockBlobClient = containerClient.getBlockBlobClient(uniqueFilePath);

//     const buffer = Buffer.from(imageurl, "base64");
//     await blockBlobClient.upload(buffer, buffer.length);
//     console.log(`Image uploaded to Azure Blob Storage: ${blockBlobClient.url}`);
//     return blockBlobClient.url;
// }
async function uploadImageToAzure(username, base64Data, imagefilename) {
    const blobServiceClient =
        BlobServiceClient.fromConnectionString(connectionString);
    const containerClient = blobServiceClient.getContainerClient(containerName);
    const uniqueFilePath = `${username}_${imagefilename}`;
    const blockBlobClient = containerClient.getBlockBlobClient(uniqueFilePath);
    const pureBase64 = base64Data.replace(/^data:(.*?);base64,/, "");
    const buffer = Buffer.from(pureBase64, "base64");
    await blockBlobClient.upload(buffer, buffer.length);
    console.log(`File uploaded to Azure Blob Storage: ${blockBlobClient.url}`);
    return blockBlobClient.url;
}



async function getParsedJSON(input) {
    if (typeof input === 'string') {
        try {
            console.log(JSON.parse(input), "---------");
            return JSON.parse(input);
        } catch (error) {
            // console.error("Error parsing JSON:", error);
            return input;
        }
    }
    return input;
}


const propertiesList = [
    "Id_2542874873", "Id_4255312805", "Id_9516348963", "Id_5774800404",
    "Id_2736750530", "Id_5848285318", "Id_3674147837", "Id_8953245505",
    "Id_7107366196", "Id_7186369555", "Id_9884709132", "Joint No",
    "Id_5116252225", "Weld Joint Number", "Id_4603701388", "Id_7340241947",
    "Id_1102793497", "Id_5892295256", "Id_1109833595", "Id_3788374188"
];

// async function findMatchingPropertyAndCheckDB(data, id) {
//     const matchedKey = propertiesList.find(key => key in data);
//     if (!matchedKey) {
//         return null;
//     }

//     const propertyValue = data[matchedKey];
//     const valuesToCheck = Array.isArray(propertyValue) ? propertyValue : [propertyValue];
//     const document = await db.collection('SteelWelding').find({
//         'Weld Joint Number': { $in: valuesToCheck },
//         _id: ObjectId.createFromHexString(id)
//     }).toArray();


//     return document.length <= 0;
// }


async function findMatchingPropertyAndCheckDB(data, id) {
    const matchedKey = propertiesList.find(key => key in data);
    if (!matchedKey) {
        return null;
    }

    const propertyValue = data[matchedKey];
    const valuesToCheck = Array.isArray(propertyValue) ? propertyValue : [propertyValue];
    const document = await db.collection('SteelWeldingIgnored').find({
        'Weld Joint Number': { $in: valuesToCheck }
    }).toArray();


    return document.length > 0;
}

// async function ActivtyCreation(data, callback) {
//     let formData = JSON.parse(data.data)
//     data = { ...formData, ...data, };
//     delete data['operation'];
//     const db = client.db("AGPTRIAL");
//     const photoDetails = await db.collection('FieldDetails').find({ formId: ObjectId.createFromHexString(data.formId.toString()), type: { $in: ['signature', 'camera', 'video'] } }, { projection: { id: 1 } }).toArray();
//     if (photoDetails.length > 0) {
//         for (const detail of photoDetails) {
//             let photoProperty = detail.id;
//             if (formData[photoProperty]) {
//                 try {
//                     const fileUrl = await uploadImageToAzure('Activity', formData[photoProperty], `${Date.now()}_${photoProperty}.jpg`);
//                     delete formData[photoProperty];
//                     formData[photoProperty] = fileUrl;
//                     delete data[photoProperty];
//                     data[photoProperty] = fileUrl;
//                 } catch (error) {
//                     console.error(`Error uploading ${photoProperty}:`, error);
//                     return ({ status: 500, message: "Error uploading in photo Creation" });
//                 }
//             }
//         }
//     }
//     try {
//         switch (data.formId.toString()) {
//             case commonFunc.forms.Stringing.formId: {
//                 const pipeNo = data["Id_7664913491"];
//                 const stringQuery = { "Id_7664913491": pipeNo };

//                 const existingStringing = await db.collection('ActivityStringing').find(stringQuery).toArray();
//                 if (existingStringing.length > 0) {
//                     callback(commonFunc.duplicateRecordCallback);
//                 } else {
//                     const pipeObj = await db.collection('SteelPipe').findOne({
//                         $or: [
//                             { "Pipe No": pipeNo },
//                             { "Pipe No": parseInt(pipeNo, 10) }
//                         ],
//                         "projectId": ObjectId.createFromHexString(data.projectId)
//                     });

//                     if (pipeObj) {
//                         const formData = await db.collection('AssetsForm').findOne({ _id: ObjectId.createFromHexString(commonFunc.forms.Pipe.formId) }, { projection: { displayField: 1 } });
//                         data["Coating No"] = pipeObj[commonFunc.pipeWidgetIds.coatingNo];
//                         data["Heat No"] = pipeObj[commonFunc.pipeWidgetIds.heatNo];
//                         data["Wall Thickness"] = pipeObj[commonFunc.pipeWidgetIds.wallThickness];
//                         const today = new Date();
//                         const date = today.getDate() + '-' + (today.getMonth() + 1) + '-' + today.getFullYear();
//                         pipeObj["Stringing"] = date;
//                         pipeObj["Status"] = commonFunc.SteelPipeStatus[2];
//                         pipeObj['lastUpdatedDate'] = new Date().toISOString();
//                         pipeObj["uniqueId"] = pipeObj[commonFunc.pipeWidgetIds.pipeNo];
//                         pipeObj[commonFunc.pipeWidgetIds.stringingDate] = data[commonFunc.stringingWidgetIds.date];
//                         pipeObj['lastConsumedDate'] = Date.now();
//                         pipeObj['submittedTime'] = new Date().toISOString();
//                         pipeObj['submittedBy'] = data.submittedBy;
//                         if (!pipeObj[commonFunc.QCStatus.key]) {
//                             pipeObj[commonFunc.QCStatus.key] = commonFunc.QCStatus.pending;
//                         }

//                         let displayFieldObj = formData.displayField.map(field => {
//                             let displayObj = {};
//                             if (field.id !== commonFunc.pipeWidgetIds.stringingDate) {
//                                 displayObj[field.label] = pipeObj[field.id];
//                             } else {
//                                 const stringingDate = new Date(pipeObj[commonFunc.pipeWidgetIds.stringingDate]);
//                                 displayObj[field.label] = displayObj[field.label] = pipeObj[commonFunc.pipeWidgetIds.stringingDate].replace(/-/g, '/');
//                             }
//                             return displayObj;
//                         });

//                         pipeObj['displayName'] = displayFieldObj;

//                         await db.collection('SteelPipe').updateOne(
//                             { _id: pipeObj._id },
//                             { $set: pipeObj }
//                         );
//                         const formsData = await db.collection('Activityforms').findOne({ _id: ObjectId.createFromHexString(commonFunc.forms.Stringing.formId) }, { projection: { displayField: 1 } });
//                         let displayField = formsData.displayField.map(field => {
//                             let displayObj = {};
//                             displayObj[field.label] = data[field.id] || "";
//                             return displayObj;
//                         });
//                         data['displayName'] = displayField;
//                         data['projectName'] = data.projectName;
//                         data['projectId'] = ObjectId.createFromHexString(data['projectId']);
//                         data['formId'] = ObjectId.createFromHexString(data['formId']);
//                         const mergedData = await mergeDataWithDefaults(data, dbData.ActivityStringing);
//                         const insertResult = await db.collection('ActivityStringing').insertOne(mergedData);
//                         if (insertResult.acknowledged === true) {
//                             callback({ status: 200,recordId:insertResult.insertedId, message: "Activity Created Successfully" });
//                         } else {
//                             callback({ status: 500, message: "Failed to insert the document" });
//                         }


//                     } else {
//                         callback({ status: 500, message: "Pipe not found" })
//                     }
//                 }
//                 break;
//             }
//             case commonFunc.forms.Coating.formId: {
//                 const JointNo = data[commonFunc.coatingWidgetIds.weldJointNumber];
//                 const existingCoating = await db.collection('ActivityCoating').find({"Id_5892295256":JointNo}).toArray();
//                 if (existingCoating.length > 0) {
//                     callback({
//                         message: "Coating has already been submitted for this Joint No",
//                         status: 500,
//                       });
//                 }
//                 const weldObj = await db.collection('SteelWelding').findOne({ "Weld Joint Number": JointNo, "projectId": ObjectId.createFromHexString(data.projectId) });
//                 if (weldObj) {
//                     weldObj["Coating"] = new Date().toLocaleDateString();
//                     await db.collection('SteelWelding').updateOne({ _id: weldObj._id }, { $set: weldObj });
//                     const formsData = await db.collection('Activityforms').findOne({ _id: ObjectId.createFromHexString(commonFunc.forms.Coating.formId) }, { projection: { displayField: 1 } });
//                     let displayField = formsData.displayField.map(field => {
//                         let displayObj = {};
//                         displayObj[field.label] = data[field.id] || "";
//                         return displayObj;
//                     });
//                     data['displayName'] = displayField;
//                     data['projectName'] = data.projectName;
//                     data['projectId'] = ObjectId.createFromHexString(data['projectId']);
//                     data['formId'] = ObjectId.createFromHexString(data['formId']);
//                     const mergedData = await mergeDataWithDefaults(data, dbData.ActivityCoating);
//                     const insertResult = await db.collection('ActivityCoating').insertOne(mergedData);
//                     if (insertResult.acknowledged === true) {
//                         callback({ status: 200,recordId:insertResult.insertedId, message: "Activity Created Successfully" });
//                     } else {
//                         callback({ status: 500, message: "Failed to insert the document" });
//                     }
//                 } else {
//                     callback(commonFunc.errorCallback);
//                 }
//                 break;
//             }

//             case commonFunc.forms.Radiography.formId: {
//                 const JointNo = data[commonFunc.radiographyWidgets.weldJointNumber];
//                 const wpsNo = data[commonFunc.radiographyWidgets.wpsNo];
//                 const rtStatus = data[commonFunc.radiographyWidgets.status];
//                 const utRequired = data[commonFunc.radiographyWidgets.utRequired];
//                 const existingRadiography = await db.collection('ActivityNDTRadiography').find({"Id_9516348963":JointNo}).toArray();
//                 if (existingRadiography.length > 1 || existingRadiography.length === 2) {
//                     callback({
//                         message: "Radiography has already been submitted for this Joint No",
//                         status: 500,
//                       });
//                 }

//                 const weldObj = await db.collection('SteelWelding').findOne({ "Weld Joint Number": JointNo, "projectId": ObjectId.createFromHexString(data.projectId) });
//                 if (weldObj) {
//                     const today = new Date();
//                     const date = today.getDate() + '-' + (today.getMonth() + 1) + '-' + today.getFullYear();
//                     if (weldObj["Radiography1"]) {
//                         weldObj["Radiography2"] = date;
//                     } else {
//                         weldObj["Radiography1"] = date;
//                     }
//                     let statusIndex = weldObj.displayName.findIndex(x => x.hasOwnProperty(commonFunc.weldWidgetIds.status));
//                     if (rtStatus == commonFunc.radiographyStatuses.notAccepted) {
//                         weldObj.weldCondition = commonFunc.WeldStatuses.needRepair;
//                         weldObj[commonFunc.weldWidgetIds.status] = commonFunc.WeldStatuses.needRepair;
//                         weldObj.displayName[statusIndex][commonFunc.weldWidgetIds.status] = commonFunc.WeldStatuses.needRepair;
//                         weldObj.RTRepair = true;
//                     } else {
//                         if (utRequired == commonFunc.radiographyStatuses.utYes) {
//                             weldObj.weldCondition = "";
//                             weldObj[commonFunc.weldWidgetIds.status] = "";
//                             weldObj.displayName[statusIndex][commonFunc.weldWidgetIds.status] = "";
//                             weldObj[commonFunc.weldWidgetIds.nextStep] = commonFunc.WeldStatuses.waitingforUT;
//                         } else {
//                             weldObj.weldCondition = commonFunc.WeldStatuses.acceptable;
//                             weldObj[commonFunc.weldWidgetIds.status] = commonFunc.WeldStatuses.acceptable;
//                             weldObj.displayName[statusIndex][commonFunc.weldWidgetIds.status] = commonFunc.WeldStatuses.acceptable;
//                         }
//                     }

//                     await db.collection('SteelWelding').updateOne({ _id: weldObj._id }, { $set: weldObj });
//                     const formsData = await db.collection('Activityforms').findOne({ _id: ObjectId.createFromHexString(commonFunc.forms.Radiography.formId) }, { projection: { displayField: 1 } });
//                     let displayField = formsData.displayField.map(field => {
//                         let displayObj = {};
//                         displayObj[field.label] = data[field.id] || "";
//                         return displayObj;
//                     });
//                     data['displayName'] = displayField;
//                     data['projectName'] = data.projectName;
//                     data['projectId'] = ObjectId.createFromHexString(data['projectId']);
//                     data['formId'] = ObjectId.createFromHexString(data['formId']);
//                     const mergedData = await mergeDataWithDefaults(data, dbData.ActivityNDTRadiography);
//                     const insertResult = await db.collection('ActivityNDTRadiography').insertOne(mergedData);
//                     if (insertResult.acknowledged === true) {
//                         callback({ status: 200,recordId:insertResult.insertedId, message: "Activity Created Successfully" });
//                     } else {
//                         callback({ status: 500, message: "Failed to insert the document" });
//                     }
//                 } else {
//                     callback({ "message": "Welding Not found", "status": 204 });
//                 }
//                 break;
//             }
//             case commonFunc.forms.MPT.formId: {
//                 const JointNo = data[commonFunc.mptWidgets.weldNo];
//                 const weldObj = await db.collection('SteelWelding').findOne({ "Weld Joint Number": JointNo, "projectId": ObjectId.createFromHexString(data.projectId) });

//                 const existingMPT = await db.collection('ActivityNDTMPT').find({"Id_1455754702":JointNo}).toArray();
//                 if (existingMPT.length > 0) {
//                     callback({
//                         message: "NDT MPT has already been submitted for this Joint No",
//                         status: 500,
//                       });
//                 }

//                 if (weldObj) {
//                     const today = new Date();
//                     const date = `${today.getDate()}-${today.getMonth() + 1}-${today.getFullYear()}`;
//                     weldObj["MPT"] = date;

//                     if (data[commonFunc.mptWidgets.results]) {
//                         const statusIndex = weldObj.displayName.findIndex(x => x.hasOwnProperty(commonFunc.weldWidgetIds.status));

//                         if (data[commonFunc.mptWidgets.results] === commonFunc.mptWeldStatuses.accepted) {
//                             weldObj.weldCondition = commonFunc.WeldStatuses.acceptable;
//                             weldObj[commonFunc.weldWidgetIds.status] = commonFunc.WeldStatuses.acceptable;
//                             weldObj.displayName[statusIndex][commonFunc.weldWidgetIds.status] = commonFunc.WeldStatuses.acceptable;
//                         } else {
//                             weldObj.weldCondition = commonFunc.WeldStatuses.needRepair;
//                             weldObj[commonFunc.weldWidgetIds.status] = commonFunc.WeldStatuses.needRepair;
//                             weldObj.displayName[statusIndex][commonFunc.weldWidgetIds.status] = commonFunc.WeldStatuses.needRepair;
//                             weldObj.MPTRepair = true;
//                         }
//                     }

//                     // Updating Weld data
//                     await db.collection('SteelWelding').updateOne({ _id: weldObj._id }, { $set: weldObj });
//                     const formsData = await db.collection('Activityforms').findOne({ _id: ObjectId.createFromHexString(commonFunc.forms.MPT.formId) }, { projection: { displayField: 1 } });
//                     let displayField = formsData.displayField.map(field => {
//                         let displayObj = {};
//                         displayObj[field.label] = data[field.id] || "";
//                         return displayObj;
//                     });
//                     data['displayName'] = displayField;
//                     data['projectName'] = data.projectName;
//                     data['projectId'] = ObjectId.createFromHexString(data['projectId']);
//                     data['formId'] = ObjectId.createFromHexString(data['formId']);
//                     const mergedData = await mergeDataWithDefaults(data, dbData.ActivityNDTMPT);
//                     const insertResult = await db.collection('ActivityNDTMPT').insertOne(mergedData);
//                     if (insertResult.acknowledged === true) {
//                         await db.collection('ActivityNDTMPT').updateOne({ _id: insertResult.insertedId }, { $set: { recordId: insertResult.insertedId.toString() } });
//                         callback({ status: 200,recordId:insertResult.insertedId, message: "Activity Created Successfully" });
//                     } else {
//                         callback({ status: 500, message: "Failed to insert the document" });
//                     }
//                 } else {
//                     callback(({ "message": "Welding not found", "status": 204 }));
//                 }
//                 break;
//             }

//             case commonFunc.forms.Ultrasonic.formId: {
//                 const JointNo = data[commonFunc.ultrasonicWidgets.jointNumber];
//                 const weldObj = await db.collection('SteelWelding').findOne({ "Weld Joint Number": JointNo, "projectId": ObjectId.createFromHexString(data.projectId) });
//                 const existingUltrasonic = await db.collection('ActivityNDTUltrasonic').find({"Id_7107366196":JointNo}).toArray();
//                 if (existingUltrasonic.length > 1 || existingUltrasonic.length === 2) {
//                     callback({
//                         message: "Ultrasonic has already been submitted for this Joint No",
//                         status: 500,
//                       });
//                 }

//                 if (weldObj) {
//                     const today = new Date();
//                     const date = `${today.getDate()}-${today.getMonth() + 1}-${today.getFullYear()}`;
//                     weldObj["Ultrasonic"] = date;

//                     if (data[commonFunc.ultrasonicWidgets.status]) {
//                         const statusIndex = weldObj.displayName.findIndex(x => x.hasOwnProperty(commonFunc.weldWidgetIds.status));

//                         if (data[commonFunc.ultrasonicWidgets.status] === commonFunc.ultrasonicWeldStatuses.accepted) {
//                             weldObj.weldCondition = commonFunc.WeldStatuses.acceptable;
//                             weldObj[commonFunc.weldWidgetIds.status] = commonFunc.WeldStatuses.acceptable;
//                             weldObj.displayName[statusIndex][commonFunc.weldWidgetIds.status] = commonFunc.WeldStatuses.acceptable;
//                         } else {
//                             weldObj.weldCondition = commonFunc.WeldStatuses.needRepair;
//                             weldObj[commonFunc.weldWidgetIds.status] = commonFunc.WeldStatuses.needRepair;
//                             weldObj.displayName[statusIndex][commonFunc.weldWidgetIds.status] = commonFunc.WeldStatuses.needRepair;
//                             weldObj.UTRepair = true;
//                         }
//                     }

//                     await db.collection('SteelWelding').updateOne({ _id: weldObj._id }, { $set: weldObj });
//                     const formsData = await db.collection('Activityforms').findOne({ _id: ObjectId.createFromHexString(commonFunc.forms.Ultrasonic.formId) }, { projection: { displayField: 1 } });
//                     let displayField = formsData.displayField.map(field => {
//                         let displayObj = {};
//                         displayObj[field.label] = data[field.id] || "";
//                         return displayObj;
//                     });
//                     data['displayName'] = displayField;
//                     data['projectName'] = data.projectName;
//                     data['projectId'] = ObjectId.createFromHexString(data['projectId']);
//                     data['formId'] = ObjectId.createFromHexString(data['formId']);
//                     const mergedData = await mergeDataWithDefaults(data, dbData.ActivityNDTUltrasonic);
//                     const insertResult = await db.collection('ActivityNDTUltrasonic').insertOne(mergedData);
//                     if (insertResult.acknowledged === true) {
//                         await db.collection('ActivityNDTUltrasonic').updateOne({ _id: insertResult.insertedId }, { $set: { recordId: insertResult.insertedId.toString() } });
//                         callback({ status: 200,recordId:insertResult.insertedId, message: "Activity Created Successfully" });
//                     } else {
//                         callback({ status: 500, message: "Failed to insert the document" });
//                     }
//                 } else {
//                     callback({ "message": "Welding not found", "status": 204 });
//                 }
//                 break;
//             }
//             case commonFunc.forms.Trenching.formId: {
//                 const soilType = data[commonFunc.trenchingWidgets.soilType];
//                 data["Soil"] = soilType === "Soil" ? "Yes" : "No";
//                 data["Tar"] = soilType === "Tar" ? "Yes" : "No";
//                 let array = await getParsedJSON(data[commonFunc.trenchingWidgets.weldJointNumber])
//                 // const existingTrenching = await db.collection('ActivityTrenching').find({"Id_1109833595":data[commonFunc.trenchingWidgets.weldJointNumber]}).toArray();
//                 // if (existingTrenching.length > 0) {
//                 //     callback({
//                 //         message: "Trenching has already been submitted for this Joint No",
//                 //         status: 500,
//                 //       });
//                 // }

//                 const today = new Date();
//                 const date = `${today.getDate()}-${today.getMonth() + 1}-${today.getFullYear()}`;
//                 const weldFindQuery = {
//                     projectId: ObjectId.createFromHexString(data.projectId),
//                     [commonFunc.weldWidgetIds.weldJointNumber]: { $in: array }
//                 };

//                 const updatedWelds = await db.collection('SteelWelding').updateMany(weldFindQuery, { $set: { trenching: date } });

//                 if (updatedWelds.matchedCount > 0) {
//                     const formsData = await db.collection('Activityforms').findOne({ _id: ObjectId.createFromHexString(commonFunc.forms.Trenching.formId) }, { projection: { displayField: 1 } });
//                     let displayField = formsData.displayField.map(field => {
//                         let displayObj = {};
//                         displayObj[field.label] = data[field.id] || "";
//                         return displayObj;
//                     });
//                     data['displayName'] = displayField;
//                     data['projectName'] = data.projectName;
//                     data[commonFunc.trenchingWidgets.weldJointNumber] = JSON.parse(data[commonFunc.trenchingWidgets.weldJointNumber])
//                     data['projectId'] = ObjectId.createFromHexString(data['projectId']);
//                     data['formId'] = ObjectId.createFromHexString(data['formId']);
//                     const mergedData = await mergeDataWithDefaults(data, dbData.ActivityTrenching);
//                     const insertResult = await db.collection('ActivityTrenching').insertOne(mergedData);
//                     if (insertResult.acknowledged === true) {
//                         await db.collection('ActivityTrenching').updateOne({ _id: insertResult.insertedId }, { $set: { recordId: insertResult.insertedId.toString() } });
//                         callback({ status: 200,recordId:insertResult.insertedId, message: "Activity Created Successfully" });
//                     } else {
//                         callback({ status: 500, message: "Failed to insert the document" });
//                     }
//                 } else {
//                     callback(commonFunc.duplicateRec);
//                 }
//                 break;
//             }
//             case commonFunc.forms.Weldrepair.formId: {
//                 const radiographyFindQuery = {
//                     [commonFunc.radiographyWidgets.weldJointNumber]: data[commonFunc.weldRepairWidgetIds.weldJointNumber]
//                 };
//                 const radiographyUpdateQuery = {
//                     [commonFunc.radiographyWidgets.typeOfRepair]: data[commonFunc.weldRepairWidgetIds.repairType]
//                 };

//                 await db.collection('ActivityNDTRadiography').updateMany(radiographyFindQuery, { $set: radiographyUpdateQuery });

//                 const JointNo = data[commonFunc.weldRepairWidgetIds.weldJointNumber];
//                 const reportNo = data[commonFunc.weldRepairWidgetIds.reportNo];
//                 const existingWeldingrepairactivity = await db.collection('ActivityWeldingrepairactivity').find({"Id_8953245505":JointNo}).toArray();
//                 if (existingWeldingrepairactivity.length > 1 || existingWeldingrepairactivity.length ===2  ) {
//                     callback({
//                         message: "Weldingrepairactivity has already been submitted for this Joint No",
//                         status: 500,
//                       });
//                 }

//                 const weldObj = await db.collection('SteelWelding').findOne({ "Weld Joint Number": JointNo, "projectId": ObjectId.createFromHexString(data.projectId) });

//                 if (weldObj) {
//                     const today = new Date();
//                     const date = `${today.getDate()}-${today.getMonth() + 1}-${today.getFullYear()}`;
//                     weldObj["weldRepair"] = date;
//                     weldObj["weldRepairReportNo"] = reportNo;

//                     const statusIndex = weldObj.displayName.findIndex(x => x.hasOwnProperty(commonFunc.weldWidgetIds.status));

//                     if (data[commonFunc.weldRepairWidgetIds.status] === commonFunc.weldRepairStatuses.accepted) {
//                         if (data[commonFunc.weldWidgetIds.nextStep] && data[commonFunc.weldWidgetIds.nextStep].length > 0) {
//                             weldObj[commonFunc.weldWidgetIds.nextStep] = data[commonFunc.weldWidgetIds.nextStep];
//                         }
//                         weldObj.weldCondition = "";
//                         weldObj[commonFunc.weldWidgetIds.status] = "";
//                         weldObj.displayName[statusIndex][commonFunc.weldWidgetIds.status] = "";
//                     } else {
//                         weldObj.weldCondition = commonFunc.WeldStatuses.needRepair;
//                         weldObj[commonFunc.weldWidgetIds.status] = commonFunc.WeldStatuses.needRepair;
//                         weldObj.displayName[statusIndex][commonFunc.weldWidgetIds.status] = commonFunc.WeldStatuses.needRepair;
//                     }

//                     await db.collection('SteelWelding').updateOne({ _id: weldObj._id }, { $set: weldObj });
//                     const formsData = await db.collection('Activityforms').findOne({ _id: ObjectId.createFromHexString(commonFunc.forms.Weldrepair.formId) }, { projection: { displayField: 1 } });
//                     let displayField = formsData.displayField.map(field => {
//                         let displayObj = {};
//                         displayObj[field.label] = data[field.id] || "";
//                         return displayObj;
//                     });
//                     data['displayName'] = displayField;
//                     data['projectName'] = data.projectName;
//                     data['projectId'] = ObjectId.createFromHexString(data['projectId']);
//                     data['formId'] = ObjectId.createFromHexString(data['formId']);
//                     const mergedData = await mergeDataWithDefaults(data, dbData.ActivityWeldingrepairactivity);
//                     const insertResult = await db.collection('ActivityWeldingrepairactivity').insertOne(mergedData);
//                     if (insertResult.acknowledged === true) {
//                         await db.collection('ActivityWeldingrepairactivity').updateOne({ _id: insertResult.insertedId }, { $set: { recordId: insertResult.insertedId.toString() } });
//                         callback({ status: 200,recordId:insertResult.insertedId, message: "Activity Created Successfully" });
//                     } else {
//                         callback({ status: 500, message: "Failed to insert the document" });
//                     }
//                 } else {
//                     callback({ status: 500, message: "No Weld Found" });
//                 }
//                 break;
//             }

//             case commonFunc.forms.DPT.formId: {
//                 const JointNo = data[commonFunc.ndtPtWidgetIds.jointNo];
//                 const weldObj = await db.collection('SteelWelding').findOne({ "Weld Joint Number": JointNo, "projectId": ObjectId.createFromHexString(data.projectId) });
//                 const existingPT = await db.collection('ActivityNDTPTOptional').find({"Id_4255312805":JointNo}).toArray();
//                 if (existingPT.length > 0) {
//                     callback({
//                         message: "NDT PT has already been submitted for this Joint No",
//                         status: 500,
//                       });
//                 }

//                 if (weldObj) {
//                     const today = new Date();
//                     const date = `${today.getDate()}-${today.getMonth() + 1}-${today.getFullYear()}`;
//                     weldObj["ndtPt"] = date;

//                     await db.collection('SteelWelding').updateOne({ _id: weldObj._id }, { $set: weldObj });
//                     const formsData = await db.collection('Activityforms').findOne({ _id: ObjectId.createFromHexString(commonFunc.forms.DPT.formId) }, { projection: { displayField: 1 } });
//                     let displayField = formsData.displayField.map(field => {
//                         let displayObj = {};
//                         displayObj[field.label] = data[field.id] || "";
//                         return displayObj;
//                     });
//                     data['displayName'] = displayField;
//                     data['projectName'] = data.projectName;
//                     data['projectId'] = ObjectId.createFromHexString(data['projectId']);
//                     data['formId'] = ObjectId.createFromHexString(data['formId']);
//                     const mergedData = await mergeDataWithDefaults(data, dbData.ActivityNDTPTOptional);
//                     const insertResult = await db.collection('ActivityNDTPTOptional').insertOne(mergedData);
//                     if (insertResult.acknowledged === true) {
//                         await db.collection('ActivityNDTPTOptional').updateOne({ _id: insertResult.insertedId }, { $set: { recordId: insertResult.insertedId.toString() } });
//                         callback({ status: 200,recordId:insertResult.insertedId, message: "Activity Created Successfully" });
//                     } else {
//                         callback({ status: 500, message: "Failed to insert the document" });
//                     }
//                 } else {
//                     callback({ status: 500, message: "No welds Found" });
//                 }
//                 break;
//             }

//             case commonFunc.forms.Lowering.formId: {
//                 const today = new Date();
//                 const date = `${today.getDate()}-${today.getMonth() + 1}-${today.getFullYear()}`;
//                 let array = await getParsedJSON(data[commonFunc.loweringWidgetIds.weldJointNumber])
//                 const weldFindQuery = {
//                     projectId: ObjectId.createFromHexString(data.projectId),
//                     [commonFunc.weldWidgetIds.weldJointNumber]: { $in: array }
//                 };
//                 const existingLowering = await db.collection('ActivityLowering').find({"Id_2736750530":data[commonFunc.loweringWidgetIds.weldJointNumber]}).toArray();
//                 if (existingLowering.length > 0) {
//                     callback({
//                         message: "Lowering has already been submitted for this Joint No",
//                         status: 500,
//                       });
//                 }

//                 const updatedWelds = await db.collection('SteelWelding').updateMany(weldFindQuery, { $set: { lowering: date } });

//                 if (updatedWelds.matchedCount > 0) {
//                     const formsData = await db.collection('Activityforms').findOne({ _id: ObjectId.createFromHexString(commonFunc.forms.Lowering.formId) }, { projection: { displayField: 1 } });
//                     let displayField = formsData.displayField.map(field => {
//                         let displayObj = {};
//                         displayObj[field.label] = data[field.id] || "";
//                         return displayObj;
//                     });
//                     data['displayName'] = displayField;
//                     data['projectName'] = data.projectName;
//                     data['projectId'] = ObjectId.createFromHexString(data['projectId']);
//                     data[commonFunc.loweringWidgetIds.weldJointNumber] = JSON.parse(data[commonFunc.loweringWidgetIds.weldJointNumber])
//                     data['formId'] = ObjectId.createFromHexString(data['formId']);
//                     const mergedData = await mergeDataWithDefaults(data, dbData.ActivityLowering);
//                     const insertResult = await db.collection('ActivityLowering').insertOne(mergedData);
//                     if (insertResult.acknowledged === true) {
//                         await db.collection('ActivityLowering').updateOne({ _id: insertResult.insertedId }, { $set: { recordId: insertResult.insertedId.toString() } });
//                         callback({ status: 200,recordId:insertResult.insertedId, message: "Activity Created Successfully" });
//                     } else {
//                         callback({ status: 500, message: "Failed to insert the document" });
//                     }
//                 } else {
//                     callback({ status: 500, message: "Weld not found" });
//                 }
//                 break;
//             }
//             case commonFunc.forms.Hydrotest.formId: {
//                 const today = new Date();
//                 const date = `${today.getDate()}-${today.getMonth() + 1}-${today.getFullYear()}`;
//                 let array = await getParsedJSON(data[commonFunc.hydrotestWidgetIds.weldJointNumber])
//                 const weldFindQuery = {
//                     projectId: ObjectId.createFromHexString(data.projectId),
//                     [commonFunc.weldWidgetIds.weldJointNumber]: { $in: array }
//                 };

//                 // const existingHydrotest = await db.collection('ActivityHydrotest').find({"Id_5774800404":data[commonFunc.hydrotestWidgetIds.weldJointNumber]}).toArray();
//                 // if (existingHydrotest.length > 0) {
//                 //     callback({
//                 //         message: "Hydrotest has already been submitted for this Joint No",
//                 //         status: 500,
//                 //       });
//                 // }

//                 const updatedWelds = await db.collection('SteelWelding').updateOne(weldFindQuery, { $set: { hydrotest: date } });
//                 if (updatedWelds.matchedCount > 0) {
//                     const formsData = await db.collection('Activityforms').findOne({ _id: ObjectId.createFromHexString(commonFunc.forms.Hydrotest.formId) }, { projection: { displayField: 1 } });
//                     let displayField = formsData.displayField.map(field => {
//                         let displayObj = {};
//                         displayObj[field.label] = data[field.id] || "";
//                         return displayObj;
//                     });
//                     data['displayName'] = displayField;
//                     data['projectName'] = data.projectName;
//                     data['projectId'] = ObjectId.createFromHexString(data['projectId']);
//                     data['formId'] = ObjectId.createFromHexString(data['formId']);

//                     data[commonFunc.hydrotestWidgetIds.weldJointNumber] = JSON.parse(data[commonFunc.hydrotestWidgetIds.weldJointNumber])
//                     const mergedData = await mergeDataWithDefaults(data, dbData.ActivityHydrotest);
//                     const insertResult = await db.collection('ActivityHydrotest').insertOne(mergedData);
//                     if (insertResult.acknowledged === true) {
//                         await db.collection('ActivityHydrotest').updateOne({ _id: insertResult.insertedId }, { $set: { recordId: insertResult.insertedId.toString() } });
//                         callback({ status: 200,recordId:insertResult.insertedId, message: "Activity Created Successfully" });
//                     } else {
//                         callback({ status: 500, message: "Failed to insert the document" });
//                     }
//                 } else {
//                     callback({ status: 500, message: "Weld Data not found" });
//                 }
//                 break;
//             }

//             case commonFunc.forms.Crossings.formId: {
//                 const today = new Date();
//                 const date = `${today.getDate()}-${today.getMonth() + 1}-${today.getFullYear()}`;
//                 let array = await getParsedJSON(data[commonFunc.crossingTestWidgetIds.weldJointNumber])
//                 const weldFindQuery = {
//                     projectId: ObjectId.createFromHexString(data.projectId),
//                     [commonFunc.weldWidgetIds.weldJointNumber]: { $in: array }
//                 };
//                 const crossingType = data[commonFunc.crossingTestWidgetIds.TypeofCrossing];
//                 let preHydroTestDate = data[commonFunc.crossingTestWidgetIds.preHydroDate];
//                 const hydrodate = new Date(preHydroTestDate);
//                 preHydroTestDate = `${hydrodate.getDate()}-${hydrodate.getMonth() + 1}-${hydrodate.getFullYear()}`;
//                 const preHydroTestReportNo = data[commonFunc.crossingTestWidgetIds.preHydroReportNo];
//                 let startPoint = data[commonFunc.crossingTestWidgetIds.startPoint];
//                 let endPoint = data[commonFunc.crossingTestWidgetIds.endPoint];
//                 data[commonFunc.crossingTestWidgetIds.weldJointNumber] = JSON.parse(data[commonFunc.crossingTestWidgetIds.weldJointNumber])

//                 if (startPoint && endPoint) {
//                     startPoint = startPoint.split(",").reverse();
//                     endPoint = endPoint.split(",").reverse();

//                     const coordinates = [startPoint, endPoint];
//                     const crossingsGeodata = { ...commonFunc.crossingsGeoData };
//                     crossingsGeodata.geometry.coordinates = coordinates;
//                     crossingsGeodata.properties.formId = ObjectId.createFromHexString(data.formId);
//                     crossingsGeodata.properties.projectId = ObjectId.createFromHexString(data.projectId);
//                     crossingsGeodata.properties.recordId = data._id ? data._id : data.recordId;
//                     crossingsGeodata.date = today;
//                     data["geoData"] = crossingsGeodata;
//                     await db.collection('assetnetworks').findOneAndUpdate(
//                         {
//                             "properties.formId": data.geoData.properties.formId,
//                             "properties.recordId": data.geoData.properties.recordId,
//                             "properties.projectId": data.geoData.properties.projectId
//                         },
//                         { $set: crossingsGeodata },
//                         { upsert: true }
//                     );
//                     const updatedWelds = await db.collection('SteelWelding').updateMany(
//                         weldFindQuery,
//                         { $set: { crossings: date, crossingDetails: crossingType, preHydroDate: preHydroTestDate, preHydroReportNo: preHydroTestReportNo } }
//                     );

//                     if (updatedWelds.matchedCount > 0) {
//                         const formsData = await db.collection('Activityforms').findOne({ _id: ObjectId.createFromHexString(commonFunc.forms.Crossings.formId) }, { projection: { displayField: 1 } });
//                         let displayField = formsData.displayField.map(field => {
//                             let displayObj = {};
//                             displayObj[field.label] = data[field.id] || "";
//                             return displayObj;
//                         });
//                         data['displayName'] = displayField;
//                         data['projectName'] = data.projectName;
//                         data['projectId'] = ObjectId.createFromHexString(data['projectId']);
//                         data['formId'] = ObjectId.createFromHexString(data['formId']);
//                         const mergedData = await mergeDataWithDefaults(data, dbData.ActivityCrossings);
//                         const insertResult = await db.collection('ActivityCrossings').insertOne(mergedData);
//                         if (insertResult.acknowledged === true) {
//                             await db.collection('ActivityCrossings').updateOne({ _id: insertResult.insertedId }, { $set: { recordId: insertResult.insertedId.toString(), "geoData.properties.recordId": insertResult.insertedId } });
//                             callback({ status: 200,recordId:insertResult.insertedId, message: "Activity Created Successfully" });
//                         } else {
//                             callback({ status: 500, message: "Failed to insert the document" });
//                         }
//                     } else {
//                         callback({ status: 500, message: "Welding not found" });
//                     }

//                 } else {
//                     const updatedWelds = await db.collection('SteelWelding').updateMany(
//                         weldFindQuery,
//                         { $set: { crossings: date, crossingDetails: crossingType, preHydroDate: preHydroTestDate, preHydroReportNo: preHydroTestReportNo } }
//                     );

//                     if (updatedWelds.matchedCount > 0) {
//                         const formsData = await db.collection('Activityforms').findOne({ _id: ObjectId.createFromHexString(commonFunc.forms.Crossings.formId) }, { projection: { displayField: 1 } });
//                         let displayField = formsData.displayField.map(field => {
//                             let displayObj = {};
//                             displayObj[field.label] = data[field.id] || "";
//                             return displayObj;
//                         });
//                         data['displayName'] = displayField;
//                         data['projectName'] = data.projectName;
//                         data['projectId'] = ObjectId.createFromHexString(data['projectId']);
//                         data['formId'] = ObjectId.createFromHexString(data['formId']);
//                         const mergedData = await mergeDataWithDefaults(data, dbData.ActivityCrossings);
//                         const insertResult = await db.collection('ActivityCrossings').insertOne(mergedData);
//                         if (insertResult.acknowledged === true) {
//                             await db.collection('ActivityCrossings').updateOne({ _id: insertResult.insertedId }, { $set: { recordId: insertResult.insertedId.toString(), "geoData.properties.recordId": insertResult.insertedId.toString() } });
//                             callback({ status: 200,recordId:insertResult.insertedId, message: "Activity Created Successfully" });
//                         } else {
//                             callback({ status: 500, message: "Failed to insert the document" });
//                         }
//                     } else {
//                         callback(commonFunc.errorCallback);
//                     }
//                 }
//                 break;
//             }

//             case commonFunc.forms.WelderPerformanceQualification.formId: {
//                 const welderId = data[commonFunc.WelderPerformanceQualificationWidgetIds.welderId];
//                 const welders = await db.collection('ActivityWelderPerformanceQualification').find({ "welderId": welderId, "projectId": ObjectId.createFromHexString(data.projectId) }).toArray();

//                 if (welders.length > 0) {
//                     callback({ status: 204, message: "Record already found" });
//                 } else {
//                     const formsData = await db.collection('Activityforms').findOne({ _id: ObjectId.createFromHexString(commonFunc.forms.WelderPerformanceQualification.formId) }, { projection: { displayField: 1 } });
//                     let displayField = formsData.displayField.map(field => {
//                         let displayObj = {};
//                         displayObj[field.label] = data[field.id] || "";
//                         return displayObj;
//                     });
//                     data['displayName'] = displayField;
//                     data['createdBy'] = data['submittedBy'];
//                     data['projectName'] = data.projectName;
//                     data['projectId'] = ObjectId.createFromHexString(data['projectId']);
//                     data['formId'] = ObjectId.createFromHexString(data['formId']);
//                     const mergedData = await mergeDataWithDefaults(data, dbData.ActivityWelderPerformanceQualification);
//                     const insertResult = await db.collection('ActivityWelderPerformanceQualification').insertOne(mergedData);
//                     if (insertResult.acknowledged === true) {
//                         await db.collection('ActivityWelderPerformanceQualification').updateOne({ _id: insertResult.insertedId }, { $set: { recordId: insertResult.insertedId.toString() } });
//                         callback({ status: 200,recordId:insertResult.insertedId, message: "Activity Created Successfully" });
//                     } else {
//                         callback({ status: 500, message: "Failed to insert the document" });
//                     }
//                 }
//                 break;
//             }
//             case commonFunc.forms.Backfilling.formId: {
//                 const today = new Date();
//                 const date = `${today.getDate()}-${today.getMonth() + 1}-${today.getFullYear()}`;
//                 let array = await getParsedJSON(data[commonFunc.backFillingWidgetIds.weldJointNumber])
//                 const weldFindQuery = {
//                     projectId: ObjectId.createFromHexString(data.projectId),
//                     [commonFunc.weldWidgetIds.weldJointNumber]: { $in: array }
//                 };

//                 const updatedWelds = await db.collection('SteelWelding').updateMany(weldFindQuery, { $set: { backfilling: date } });
//                 if (updatedWelds.matchedCount > 0) {
//                     const formsData = await db.collection('Activityforms').findOne({ _id: ObjectId.createFromHexString(commonFunc.forms.Backfilling.formId) }, { projection: { displayField: 1 } });
//                     let displayField = formsData.displayField.map(field => {
//                         let displayObj = {};
//                         displayObj[field.label] = data[field.id] || "";
//                         return displayObj;
//                     });
//                     data['displayName'] = displayField;
//                     // data['createdBy']=data['submittedBy'];
//                     data['projectName'] = data.projectName;
//                     data['projectId'] = ObjectId.createFromHexString(data['projectId']);
//                     data['formId'] = ObjectId.createFromHexString(data['formId']);
//                     data[commonFunc.backFillingWidgetIds.weldJointNumber] = JSON.parse(data[commonFunc.backFillingWidgetIds.weldJointNumber])
//                     const mergedData = await mergeDataWithDefaults(data, dbData.ActivityBackfilling);
//                     const insertResult = await db.collection('ActivityBackfilling').insertOne(mergedData);
//                     if (insertResult.acknowledged === true) {
//                         await db.collection('ActivityBackfilling').updateOne({ _id: insertResult.insertedId }, { $set: { recordId: insertResult.insertedId.toString() } });
//                         callback({ status: 200,recordId:insertResult.insertedId, message: "Activity Created Successfully" });
//                     } else {
//                         callback({ status: 500, message: "Failed to insert the document" });
//                     }
//                 } else {
//                     callback({ status: 500, message: "Welding not found" });
//                 }
//                 break;
//             }

//             default:
//                 {
//                     const formsData = await db.collection('Activityforms').findOne({ _id: ObjectId.createFromHexString(data.formId.toString()) }, { projection: { displayField: 1, name: 1 } });
//                     const collectionName = 'Activity' + formsData.name.replace(/[^a-zA-Z0-9]/g, '');
//                     let displayField = formsData.displayField.map(field => {
//                         let displayObj = {};
//                         displayObj[field.label] = data[field.id] || "";
//                         return displayObj;
//                     });
//                     data['displayName'] = displayField;
//                     data['projectName'] = data.projectName;
//                     data['projectId'] = ObjectId.createFromHexString(data['projectId']);
//                     data['formId'] = ObjectId.createFromHexString(data['formId']);
//                     const mergedData = await mergeDataWithDefaults(data, dbData[collectionName]);
//                     const insertResult = await db.collection(collectionName).insertOne(mergedData);
//                     if (insertResult.acknowledged === true) {
//                         await db.collection(collectionName).updateOne({ _id: insertResult.insertedId }, { $set: { recordId: insertResult.insertedId.toString() } });
//                         callback({ status: 200,recordId:insertResult.insertedId, message: "Activity Created Successfully" });
//                     } else {
//                         callback({ status: 500, message: "Failed to insert the document" });
//                     }
//                 }
//                 break;
//         }
//     } catch (error) {
//         console.error('Error during MongoDB operation:', error);
//         response = { status: 'error', message: error.message };
//     }
// }//old code without transaction

async function ActivtyCreation(data, callback) {
    // 1. Start the session
    const session = client.startSession();
    let hasTransactionEnded = false; // Track if we've committed or aborted

    try {
        // 2. Start the transaction
        session.startTransaction();

        // ------------------------ Original Code with Transaction Edits ------------------------
        let formData = JSON.parse(data.data);
        data = { ...formData, ...data };
        delete data['operation'];

        const db = client.db("AGPTRIAL");

        // Use session in your DB calls
        const photoDetails = await db.collection('FieldDetails')
            .find({
                formId: ObjectId.createFromHexString(data.formId.toString()),
                type: { $in: ['signature', 'camera', 'video'] }
            }, { projection: { id: 1 }, session })
            .toArray();

        // if (photoDetails.length > 0) {
        //     for (const detail of photoDetails) {
        //         let photoProperty = detail.id;
        //         if (formData[photoProperty]) {
        //             try {
        //                 const fileUrl = await uploadImageToAzure(
        //                     'Activity',
        //                     formData[photoProperty],
        //                     `${Date.now()}_${photoProperty}.jpg`
        //                 );
        //                 delete formData[photoProperty];
        //                 formData[photoProperty] = fileUrl;
        //                 delete data[photoProperty];
        //                 data[photoProperty] = fileUrl;
        //             } catch (error) {
        //                 console.error(`Error uploading ${photoProperty}:`, error);
        //                 // Abort & end session, then return
        //                 await session.abortTransaction();
        //                 hasTransactionEnded = true;
        //                 session.endSession();
        //                 return callback({
        //                     status: 500,
        //                     message: "Error uploading in photo Creation"
        //                 });
        //             }
        //         }
        //     }
        // }
        let base64Pattern = /^data:(.*?);base64,/;
        if (photoDetails.length > 0) {
            for (const detail of photoDetails) {
                const photoProperty = detail.id;

                if (formData[photoProperty] && formData[photoProperty] !== '' && base64Pattern.test(formData[photoProperty])) {
                    try {
                        const base64Data = formData[photoProperty];

                        // Extract MIME type from base64 string
                        const mimeTypeMatch = base64Data.match(/^data:(.*?);base64,/);
                        if (!mimeTypeMatch) {
                            return abortWithError({
                                status: 400,
                                message: `Invalid file format for ${photoProperty}`,
                            });
                        }

                        const mimeType = mimeTypeMatch[1];
                        const fileExtension = mimeType.split('/')[1];
                        const fileName = `${Date.now()}_${photoProperty}.${fileExtension}`;

                        const fileUrl = await uploadImageToAzure("Activity", base64Data, fileName);

                        formData[photoProperty] = fileUrl;
                        data[photoProperty] = fileUrl;
                    } catch (error) {
                        return abortWithError({
                            status: 500,
                            message: `Error uploading ${photoProperty}`,
                        });
                    }
                }
            }
        }

        const dropdowns = await db.collection('FieldDetails')
            .find({
                formId: ObjectId.createFromHexString(data.formId.toString()),
                type: { $in: ['checkBox', 'select', 'dynamicdropdown', 'calendar',] }
            }, {
                projection: {
                    id: 1, type: 1,
                    isAllowMultiselection: 1
                }, session
            })
            .toArray();

        if (dropdowns.length > 0) {
            for (const detail of dropdowns) {
                const idProps = detail.id;
                const typeProps = detail.type;

                if (formData[idProps] && formData[idProps] !== '') {
                    try {
                        if (typeProps === 'checkBox') {
                            processFormData("checkBox", idProps, data);
                        } else if ((typeProps === 'select' || typeProps === 'dynamicdropdown') && detail.isAllowMultiselection) {
                            processFormData(typeProps, idProps, data);
                        } else if (typeProps === 'calendar') {
                            processFormData("calendar", idProps, data);
                        }

                    } catch (error) {
                        data[idProps] = data[idProps];
                    }
                }
            }
        }


        function processFormData(typeProps, idProps, formData) {
            let data = formData[idProps];

            if (typeProps === "checkBox") {
                if (typeof data === "string") {
                    try {
                        data = JSON.parse(data);
                    } catch (e) {
                        console.warn(`Invalid JSON for checkBox: ${data}`);
                    }
                }

                if (Array.isArray(data)) {
                    formData[idProps] = data.join(",");
                }
            }
            else if (typeProps === "select" || typeProps === "dynamicdropdown") {
                if (typeof data === "string") {
                    try {
                        data = JSON.parse(data);
                    } catch (e) {
                        data = data.includes(";") ? data.split(";") : data.split(",");
                    }
                }

                if (!Array.isArray(data)) {
                    data = [data];
                }

                formData[idProps] = data;
            }
            else if (typeProps === "calendar") {
                console.log(data);

                if (typeof data === "string" || typeof data === "number") {
                    let formattedDate = moment(data, ["DD-MM-YYYY",
                        moment.ISO_8601 // Also supports ISO formats dynamically
                    ], true);
                    if (!formattedDate.isValid()) {
                        formattedDate = moment(data, "DD-MM-YYYY", true);
                    }

                    // If still invalid, log an error and return null
                    if (!formattedDate.isValid()) {
                        console.log(` Invalid date format for calendar: ${data}`);
                        formData[idProps] = null;
                    } else {
                        // Convert to full ISO 8601 format (`YYYY-MM-DDTHH:mm:ss.SSSZ`)
                        formData[idProps] = new Date(formattedDate).toISOString();
                    }

                }
            }
        }


        // Main switch block
        switch (data.formId.toString()) {
            // =============================== STRINGING ===============================
            case commonFunc.forms.Stringing.formId: {
                const pipeNo = data["Id_7664913491"];
                const stringQuery = { "Id_7664913491": pipeNo };

                const existingStringing = await db.collection('ActivityStringing')
                    .find(stringQuery, { session })
                    .toArray();

                if (existingStringing.length > 0) {
                    // Duplicate => abort
                    await session.abortTransaction();
                    hasTransactionEnded = true;
                    session.endSession();
                    return callback(commonFunc.duplicateRecordCallback);
                }
                // No duplicates => proceed
                const pipeObj = await db.collection('SteelPipe').findOne(
                    {
                        $or: [
                            { "Pipe No": pipeNo },
                            { "Pipe No": parseInt(pipeNo, 10) }
                        ],
                        "projectId": ObjectId.createFromHexString(data.projectId)
                    },
                    { session }
                );

                if (!pipeObj) {
                    // Pipe not found => abort
                    await session.abortTransaction();
                    hasTransactionEnded = true;
                    session.endSession();
                    return callback({ status: 500, message: "Pipe not found" });
                }

                // Pipe found => proceed
                const pipeFormData = await db.collection('AssetsForm')
                    .findOne(
                        { _id: ObjectId.createFromHexString(commonFunc.forms.Pipe.formId) },
                        { projection: { displayField: 1 }, session }
                    );

                data["Coating No"] = pipeObj[commonFunc.pipeWidgetIds.coatingNo];
                data["Heat No"] = pipeObj[commonFunc.pipeWidgetIds.heatNo];
                data["Wall Thickness"] = pipeObj[commonFunc.pipeWidgetIds.wallThickness];
                const today = new Date();
                const date = today.getDate() + '-' + (today.getMonth() + 1) + '-' + today.getFullYear();

                pipeObj["Stringing"] = date;
                pipeObj["Status"] = commonFunc.SteelPipeStatus[2];
                pipeObj['lastUpdatedDate'] = new Date().toISOString();
                pipeObj["uniqueId"] = pipeObj[commonFunc.pipeWidgetIds.pipeNo];
                pipeObj[commonFunc.pipeWidgetIds.stringingDate] = data[commonFunc.stringingWidgetIds.date];
                pipeObj['lastConsumedDate'] = Date.now();
                pipeObj['submittedTime'] = new Date().toISOString();
                pipeObj['submittedBy'] = data['submittedBy'];

                if (!pipeObj[commonFunc.QCStatus.key]) {
                    pipeObj[commonFunc.QCStatus.key] = commonFunc.QCStatus.pending;
                }

                let displayFieldObj = pipeFormData.displayField.map(field => {
                    let displayObj = {};
                    if (field.id !== commonFunc.pipeWidgetIds.stringingDate) {
                        displayObj[field.label] = pipeObj[field.id];
                    } else {
                        // Convert yyyy-mm-dd => yyyy/mm/dd
                        displayObj[field.label] = pipeObj[commonFunc.pipeWidgetIds.stringingDate].replace(/-/g, '/');
                    }
                    return displayObj;
                });
                pipeObj['displayName'] = displayFieldObj;

                await db.collection('SteelPipe')
                    .updateOne(
                        { _id: pipeObj._id },
                        { $set: pipeObj },
                        { session }
                    );

                const formsData = await db.collection('Activityforms')
                    .findOne(
                        { _id: ObjectId.createFromHexString(commonFunc.forms.Stringing.formId) },
                        { projection: { displayField: 1 }, session }
                    );

                let displayField = formsData.displayField.map(field => {
                    let displayObj = {};
                    displayObj[field.label] = data[field.id] || "";
                    return displayObj;
                });

                data['displayName'] = displayField;
                data['projectName'] = data.projectName;
                data['projectId'] = ObjectId.createFromHexString(data['projectId']);
                data['formId'] = ObjectId.createFromHexString(data['formId']);

                const mergedData = await mergeDataWithDefaults(data, dbData.ActivityStringing);
                const insertResult = await db.collection('ActivityStringing')
                    .insertOne(mergedData, { session });

                if (!insertResult.acknowledged) {
                    // Insert fail => abort
                    await session.abortTransaction();
                    hasTransactionEnded = true;
                    session.endSession();
                    return callback({
                        status: 500,
                        message: "Failed to insert the document"
                    });
                }

                // Success => commit
                await session.commitTransaction();
                hasTransactionEnded = true;
                session.endSession();
                return callback({
                    status: 200,
                    recordId: insertResult.insertedId,
                    message: "Activity Created Successfully"
                });
            }

            // ================================ COATING ================================
            case commonFunc.forms.Coating.formId: {
                const JointNo = data[commonFunc.coatingWidgetIds.weldJointNumber];
                const existingCoating = await db.collection('ActivityCoating')
                    .find({ "Id_5892295256": JointNo, "projectId": ObjectId.createFromHexString(data.projectId) }, { session })
                    .toArray();

                if (existingCoating.length > 0) {
                    // Already coated => abort
                    await session.abortTransaction();
                    hasTransactionEnded = true;
                    session.endSession();
                    return callback({
                        message: "Coating has already been submitted for this Joint No",
                        status: 500,
                    });
                }

                const weldObj = await db.collection('SteelWelding')
                    .findOne(
                        {
                            "Weld Joint Number": JointNo,
                            $or: [
                                { projectId: ObjectId.createFromHexString(data?.projectId) },
                                { projectId: data?.projectId }
                            ]
                        },
                        { session }
                    );
                if (data['weldRecordId']) {
                    const result = await findMatchingPropertyAndCheckDB(data, data['weldRecordId']);
                    if (result) {
                        data['isIgnored'] = true;
                    }
                }
                if (!weldObj) {
                    // Not found => abort
                    await session.abortTransaction();
                    hasTransactionEnded = true;
                    session.endSession();
                    return callback({ status: 500, message: "No welds Found" });
                }

                // Found => proceed
                weldObj["Coating"] = new Date().toLocaleDateString();

                await db.collection('SteelWelding')
                    .updateOne({ _id: weldObj._id }, { $set: weldObj }, { session });

                const formsData = await db.collection('Activityforms')
                    .findOne(
                        { _id: ObjectId.createFromHexString(commonFunc.forms.Coating.formId) },
                        { projection: { displayField: 1 }, session }
                    );

                let displayField = formsData.displayField.map(field => {
                    let displayObj = {};
                    displayObj[field.label] = data[field.id] || '';
                    return displayObj;
                });

                data['displayName'] = displayField;
                data['projectName'] = data.projectName;
                data['projectId'] = ObjectId.createFromHexString(data['projectId']);
                data['formId'] = ObjectId.createFromHexString(data['formId']);

                const mergedData = await mergeDataWithDefaults(data, dbData.ActivityCoating);
                const insertResult = await db.collection('ActivityCoating')
                    .insertOne(mergedData, { session });

                if (!insertResult.acknowledged) {
                    // Insert fail => abort
                    await session.abortTransaction();
                    hasTransactionEnded = true;
                    session.endSession();
                    return callback({
                        status: 500,
                        message: "Failed to insert the document"
                    });
                }

                // Success => commit
                await session.commitTransaction();
                hasTransactionEnded = true;
                session.endSession();
                return callback({
                    status: 200,
                    recordId: insertResult.insertedId,
                    message: "Activity Created Successfully"
                });
            }

            // ============================== RADIOGRAPHY ==============================
            case commonFunc.forms.Radiography.formId: {
                const JointNo = data[commonFunc.radiographyWidgets.weldJointNumber];
                const wpsNo = data[commonFunc.radiographyWidgets.wpsNo];
                const rtStatus = data[commonFunc.radiographyWidgets.status];
                const utRequired = data[commonFunc.radiographyWidgets.utRequired];

                const existingRadiography = await db.collection('ActivityNDTRadiography')
                    .find({ "Id_9516348963": JointNo, "projectId": ObjectId.createFromHexString(data.projectId) }, { session })
                    .toArray();

                if (existingRadiography.length > 1 || existingRadiography.length === 2) {
                    // Already submitted => abort
                    await session.abortTransaction();
                    hasTransactionEnded = true;
                    session.endSession();
                    return callback({
                        message: "Radiography has already been submitted for this Joint No",
                        status: 500,
                    });
                }

                const weldObj = await db.collection('SteelWelding')
                    .findOne(
                        {
                            "Weld Joint Number": JointNo,
                            $or: [
                                { projectId: ObjectId.createFromHexString(data?.projectId) },
                                { projectId: data?.projectId }
                            ]
                        },
                        { session }
                    );
                // if (data['weldRecordId']) {
                //     const result = await findMatchingPropertyAndCheckDB(data, data['weldRecordId']);
                //     if (result) {
                //         data['isIgnored'] = true;
                //     }
                // }
                try {
                    const result = await findMatchingPropertyAndCheckDB(data, data['weldRecordId']);
                    if (result) {
                        return callback({
                            message: "Welding has been ignored",
                            status: 500,
                        });
                    }
                } catch (err) { }

                if (!weldObj) {
                    // Not found => abort
                    await session.abortTransaction();
                    hasTransactionEnded = true;
                    session.endSession();
                    return callback({ message: "Welding Not found", status: 204 });
                }

                // Found => proceed
                const today = new Date();
                const date = today.getDate() + '-' + (today.getMonth() + 1) + '-' + today.getFullYear();
                if (weldObj["Radiography1"]) {
                    weldObj["Radiography2"] = date;
                } else {
                    weldObj["Radiography1"] = date;
                }
                let statusIndex = weldObj.displayName.findIndex(
                    x => x.hasOwnProperty(commonFunc.weldWidgetIds.status)
                );

                if (rtStatus == commonFunc.radiographyStatuses.notAccepted) {
                    weldObj.weldCondition = commonFunc.WeldStatuses.needRepair;
                    weldObj[commonFunc.weldWidgetIds.status] = commonFunc.WeldStatuses.needRepair;
                    weldObj.displayName[statusIndex][commonFunc.weldWidgetIds.status] = commonFunc.WeldStatuses.needRepair;
                    weldObj.RTRepair = true;
                } else {
                    if (utRequired == commonFunc.radiographyStatuses.utYes) {
                        weldObj.weldCondition = "";
                        weldObj[commonFunc.weldWidgetIds.status] = "";
                        weldObj.displayName[statusIndex][commonFunc.weldWidgetIds.status] = "";
                        weldObj[commonFunc.weldWidgetIds.nextStep] = commonFunc.WeldStatuses.waitingforUT;
                    } else {
                        weldObj.weldCondition = commonFunc.WeldStatuses.acceptable;
                        weldObj[commonFunc.weldWidgetIds.status] = commonFunc.WeldStatuses.acceptable;
                        weldObj.displayName[statusIndex][commonFunc.weldWidgetIds.status] = commonFunc.WeldStatuses.acceptable;
                    }
                }

                await db.collection('SteelWelding')
                    .updateOne({ _id: weldObj._id }, { $set: weldObj }, { session });

                const formsData = await db.collection('Activityforms')
                    .findOne(
                        { _id: ObjectId.createFromHexString(commonFunc.forms.Radiography.formId) },
                        { projection: { displayField: 1 }, session }
                    );

                let displayField = formsData.displayField.map(field => {
                    let displayObj = {};
                    displayObj[field.label] = data[field.id] || "";
                    return displayObj;
                });

                data['displayName'] = displayField;
                data['projectName'] = data.projectName;
                data['projectId'] = ObjectId.createFromHexString(data['projectId']);
                data['formId'] = ObjectId.createFromHexString(data['formId']);

                const mergedData = await mergeDataWithDefaults(data, dbData.ActivityNDTRadiography);
                const insertResult = await db.collection('ActivityNDTRadiography')
                    .insertOne(mergedData, { session });

                if (!insertResult.acknowledged) {
                    // Insert fail => abort
                    await session.abortTransaction();
                    hasTransactionEnded = true;
                    session.endSession();
                    return callback({
                        status: 500,
                        message: "Failed to insert the document"
                    });
                }

                // Success => commit
                await session.commitTransaction();
                hasTransactionEnded = true;
                session.endSession();
                return callback({
                    status: 200,
                    recordId: insertResult.insertedId,
                    message: "Activity Created Successfully"
                });
            }

            // ================================ MPT ================================
            case commonFunc.forms.MPT.formId: {
                const JointNo = data[commonFunc.mptWidgets.weldNo];
                const weldObj = await db.collection('SteelWelding')
                    .findOne(
                        {
                            "Weld Joint Number": JointNo,
                            $or: [
                                { projectId: ObjectId.createFromHexString(data?.projectId) },
                                { projectId: data?.projectId }
                            ]
                        },
                        { session }
                    );

                const existingMPT = await db.collection('ActivityNDTMPT')
                    .find({ "Id_1455754702": JointNo, "projectId": ObjectId.createFromHexString(data.projectId) }, { session })
                    .toArray();

                if (existingMPT.length > 1) {
                    // Already submitted => abort
                    await session.abortTransaction();
                    hasTransactionEnded = true;
                    session.endSession();
                    return callback({
                        message: "NDT MPT has already been submitted for this Joint No",
                        status: 500,
                    });
                }

                if (data['weldRecordId']) {
                    const result = await findMatchingPropertyAndCheckDB(data, data['weldRecordId']);
                    if (result) {
                        data['isIgnored'] = true;
                    }
                }

                if (!weldObj) {
                    // Not found => abort
                    await session.abortTransaction();
                    hasTransactionEnded = true;
                    session.endSession();
                    return callback({ message: "Welding not found", status: 204 });
                }

                // Found => proceed
                const today = new Date();
                const date = `${today.getDate()}-${today.getMonth() + 1}-${today.getFullYear()}`;
                weldObj["MPT"] = date;

                if (data[commonFunc.mptWidgets.results]) {
                    const statusIndex = weldObj.displayName.findIndex(
                        x => x.hasOwnProperty(commonFunc.weldWidgetIds.status)
                    );

                    if (data[commonFunc.mptWidgets.results] === commonFunc.mptWeldStatuses.accepted) {
                        weldObj.weldCondition = commonFunc.WeldStatuses.acceptable;
                        weldObj[commonFunc.weldWidgetIds.status] = commonFunc.WeldStatuses.acceptable;
                        weldObj.displayName[statusIndex][commonFunc.weldWidgetIds.status] = commonFunc.WeldStatuses.acceptable;
                    } else {
                        weldObj.weldCondition = commonFunc.WeldStatuses.needRepair;
                        weldObj[commonFunc.weldWidgetIds.status] = commonFunc.WeldStatuses.needRepair;
                        weldObj.displayName[statusIndex][commonFunc.weldWidgetIds.status] = commonFunc.WeldStatuses.needRepair;
                        weldObj.MPTRepair = true;
                    }
                }

                await db.collection('SteelWelding')
                    .updateOne({ _id: weldObj._id }, { $set: weldObj }, { session });

                const formsData = await db.collection('Activityforms')
                    .findOne(
                        { _id: ObjectId.createFromHexString(commonFunc.forms.MPT.formId) },
                        { projection: { displayField: 1 }, session }
                    );

                let displayField = formsData.displayField.map(field => {
                    let displayObj = {};
                    displayObj[field.label] = data[field.id] || "";
                    return displayObj;
                });

                data['displayName'] = displayField;
                data['projectName'] = data.projectName;
                data['projectId'] = ObjectId.createFromHexString(data['projectId']);
                data['formId'] = ObjectId.createFromHexString(data['formId']);

                const mergedData = await mergeDataWithDefaults(data, dbData.ActivityNDTMPT);
                const insertResult = await db.collection('ActivityNDTMPT')
                    .insertOne(mergedData, { session });

                if (!insertResult.acknowledged) {
                    // Insert fail => abort
                    await session.abortTransaction();
                    hasTransactionEnded = true;
                    session.endSession();
                    return callback({
                        status: 500,
                        message: "Failed to insert the document"
                    });
                }

                // On success
                await db.collection('ActivityNDTMPT')
                    .updateOne(
                        { _id: insertResult.insertedId },
                        { $set: { recordId: insertResult.insertedId.toString() } },
                        { session }
                    );

                // Commit => success
                await session.commitTransaction();
                hasTransactionEnded = true;
                session.endSession();
                return callback({
                    status: 200,
                    recordId: insertResult.insertedId,
                    message: "Activity Created Successfully"
                });
            }

            // ============================== ULTRASONIC ==============================
            case commonFunc.forms.Ultrasonic.formId: {
                const JointNo = data[commonFunc.ultrasonicWidgets.jointNumber];
                const weldObj = await db.collection('SteelWelding')
                    .findOne(
                        {
                            "Weld Joint Number": JointNo,
                            $or: [
                                { projectId: ObjectId.createFromHexString(data?.projectId) },
                                { projectId: data?.projectId }
                            ]
                        },
                        { session }
                    );

                const existingUltrasonic = await db.collection('ActivityNDTUltrasonic')
                    .find({ "Id_7107366196": JointNo, "projectId": ObjectId.createFromHexString(data.projectId) }, { session })
                    .toArray();

                if (existingUltrasonic.length > 1 || existingUltrasonic.length === 2) {
                    // Already submitted => abort
                    await session.abortTransaction();
                    hasTransactionEnded = true;
                    session.endSession();
                    return callback({
                        message: "Ultrasonic has already been submitted for this Joint No",
                        status: 500,
                    });
                }

                if (data['weldRecordId']) {
                    const result = await findMatchingPropertyAndCheckDB(data, data['weldRecordId']);
                    if (result) {
                        data['isIgnored'] = true;
                    }
                }

                if (!weldObj) {
                    // Not found => abort
                    await session.abortTransaction();
                    hasTransactionEnded = true;
                    session.endSession();
                    return callback({ message: "Welding not found", status: 204 });
                }
                // Found => proceed
                const today = new Date();
                const date = `${today.getDate()}-${today.getMonth() + 1}-${today.getFullYear()}`;
                weldObj["Ultrasonic"] = date;

                if (data[commonFunc.ultrasonicWidgets.status]) {
                    const statusIndex = weldObj.displayName.findIndex(
                        x => x.hasOwnProperty(commonFunc.weldWidgetIds.status)
                    );

                    if (data[commonFunc.ultrasonicWidgets.status] === commonFunc.ultrasonicWeldStatuses.accepted) {
                        weldObj.weldCondition = commonFunc.WeldStatuses.acceptable;
                        weldObj[commonFunc.weldWidgetIds.status] = commonFunc.WeldStatuses.acceptable;
                        weldObj.displayName[statusIndex][commonFunc.weldWidgetIds.status] = commonFunc.WeldStatuses.acceptable;
                    } else {
                        weldObj.weldCondition = commonFunc.WeldStatuses.needRepair;
                        weldObj[commonFunc.weldWidgetIds.status] = commonFunc.WeldStatuses.needRepair;
                        weldObj.displayName[statusIndex][commonFunc.weldWidgetIds.status] = commonFunc.WeldStatuses.needRepair;
                        weldObj.UTRepair = true;
                    }
                }

                await db.collection('SteelWelding')
                    .updateOne({ _id: weldObj._id }, { $set: weldObj }, { session });

                const formsData = await db.collection('Activityforms')
                    .findOne(
                        { _id: ObjectId.createFromHexString(commonFunc.forms.Ultrasonic.formId) },
                        { projection: { displayField: 1 }, session }
                    );

                let displayField = formsData.displayField.map(field => {
                    let displayObj = {};
                    displayObj[field.label] = data[field.id] || "";
                    return displayObj;
                });

                data['displayName'] = displayField;
                data['projectName'] = data.projectName;
                data['projectId'] = ObjectId.createFromHexString(data['projectId']);
                data['formId'] = ObjectId.createFromHexString(data['formId']);

                const mergedData = await mergeDataWithDefaults(data, dbData.ActivityNDTUltrasonic);
                const insertResult = await db.collection('ActivityNDTUltrasonic')
                    .insertOne(mergedData, { session });

                if (!insertResult.acknowledged) {
                    // Insert fail => abort
                    await session.abortTransaction();
                    hasTransactionEnded = true;
                    session.endSession();
                    return callback({
                        status: 500,
                        message: "Failed to insert the document"
                    });
                }

                await db.collection('ActivityNDTUltrasonic')
                    .updateOne(
                        { _id: insertResult.insertedId },
                        { $set: { recordId: insertResult.insertedId.toString() } },
                        { session }
                    );

                // Commit => success
                await session.commitTransaction();
                hasTransactionEnded = true;
                session.endSession();
                return callback({
                    status: 200,
                    recordId: insertResult.insertedId,
                    message: "Activity Created Successfully"
                });
            }

            // =============================== TRENCHING ===============================
            case commonFunc.forms.Trenching.formId: {
                const soilType = data[commonFunc.trenchingWidgets.soilType];
                data["Soil"] = soilType === "Soil" ? "Yes" : "No";
                data["Tar"] = soilType === "Tar" ? "Yes" : "No";
                let array = await getParsedJSON(data[commonFunc.trenchingWidgets.weldJointNumber]);

                const today = new Date();
                const date = `${today.getDate()}-${today.getMonth() + 1}-${today.getFullYear()}`;
                const weldFindQuery = {
                    projectId: ObjectId.createFromHexString(data.projectId),
                    [commonFunc.weldWidgetIds.weldJointNumber]: { $in: array }
                };

                if (data['weldRecordId']) {
                    const result = await findMatchingPropertyAndCheckDB(data, data['weldRecordId']);
                    if (result) {
                        data['isIgnored'] = true;
                    }
                }

                const updatedWelds = await db.collection('SteelWelding')
                    .updateMany(weldFindQuery, { $set: { trenching: date } }, { session });

                if (updatedWelds.matchedCount === 0) {
                    // Not found => abort
                    await session.abortTransaction();
                    hasTransactionEnded = true;
                    session.endSession();
                    return callback(commonFunc.duplicateRec);
                }

                // Found => proceed
                const formsData = await db.collection('Activityforms')
                    .findOne(
                        { _id: ObjectId.createFromHexString(commonFunc.forms.Trenching.formId) },
                        { projection: { displayField: 1 }, session }
                    );

                let displayField = formsData.displayField.map(field => {
                    let displayObj = {};
                    displayObj[field.label] = data[field.id] || "";
                    return displayObj;
                });

                data['displayName'] = displayField;
                data['projectName'] = data.projectName;
                data[commonFunc.trenchingWidgets.weldJointNumber] = (data[commonFunc.trenchingWidgets.weldJointNumber]);
                data['projectId'] = ObjectId.createFromHexString(data['projectId']);
                data['formId'] = ObjectId.createFromHexString(data['formId']);

                const mergedData = await mergeDataWithDefaults(data, dbData.ActivityTrenching);
                const insertResult = await db.collection('ActivityTrenching')
                    .insertOne(mergedData, { session });

                if (!insertResult.acknowledged) {
                    // Insert fail => abort
                    await session.abortTransaction();
                    hasTransactionEnded = true;
                    session.endSession();
                    return callback({
                        status: 500,
                        message: "Failed to insert the document"
                    });
                }

                await db.collection('ActivityTrenching')
                    .updateOne(
                        { _id: insertResult.insertedId },
                        { $set: { recordId: insertResult.insertedId.toString() } },
                        { session }
                    );

                // Commit => success
                await session.commitTransaction();
                hasTransactionEnded = true;
                session.endSession();
                return callback({
                    status: 200,
                    recordId: insertResult.insertedId,
                    message: "Activity Created Successfully"
                });
            }

            // =============================== WELD REPAIR ===============================
            case commonFunc.forms.Weldrepair.formId: {
                const radiographyFindQuery = {
                    [commonFunc.radiographyWidgets.weldJointNumber]: data[commonFunc.weldRepairWidgetIds.weldJointNumber]
                };
                const radiographyUpdateQuery = {
                    [commonFunc.radiographyWidgets.typeOfRepair]: data[commonFunc.weldRepairWidgetIds.repairType]
                };

                await db.collection('ActivityNDTRadiography')
                    .updateMany(radiographyFindQuery, { $set: radiographyUpdateQuery }, { session });

                const JointNo = data[commonFunc.weldRepairWidgetIds.weldJointNumber];
                const reportNo = data[commonFunc.weldRepairWidgetIds.reportNo];

                const existingWeldingrepairactivity = await db.collection('ActivityWeldingrepairactivity')
                    .find({ "Id_8953245505": JointNo, "projectId": ObjectId.createFromHexString(data.projectId) }, { session })
                    .toArray();

                if (existingWeldingrepairactivity.length > 1 || existingWeldingrepairactivity.length === 2) {
                    // Already submitted => abort
                    await session.abortTransaction();
                    hasTransactionEnded = true;
                    session.endSession();
                    return callback({
                        message: "Weldingrepairactivity has already been submitted for this Joint No",
                        status: 500,
                    });
                }

                const weldObj = await db.collection('SteelWelding')
                    .findOne(
                        {
                            "Weld Joint Number": JointNo,
                            $or: [
                                { projectId: ObjectId.createFromHexString(data?.projectId) },
                                { projectId: data?.projectId }
                            ]
                        },
                        { session }
                    );

                if (data['weldRecordId']) {
                    const result = await findMatchingPropertyAndCheckDB(data, data['weldRecordId']);
                    if (result) {
                        data['isIgnored'] = true;
                    }
                }

                if (!weldObj) {
                    // Not found => abort
                    await session.abortTransaction();
                    hasTransactionEnded = true;
                    session.endSession();
                    return callback({ status: 500, message: "No Weld Found" });
                }

                // Found => proceed
                const today = new Date();
                const date = `${today.getDate()}-${today.getMonth() + 1}-${today.getFullYear()}`;
                weldObj["weldRepair"] = date;
                weldObj["weldRepairReportNo"] = reportNo;

                const statusIndex = weldObj.displayName.findIndex(
                    x => x.hasOwnProperty(commonFunc.weldWidgetIds.status)
                );

                if (data[commonFunc.weldRepairWidgetIds.status] === commonFunc.weldRepairStatuses.accepted) {
                    if (data[commonFunc.weldWidgetIds.nextStep] && data[commonFunc.weldWidgetIds.nextStep].length > 0) {
                        weldObj[commonFunc.weldWidgetIds.nextStep] = data[commonFunc.weldWidgetIds.nextStep];
                    }
                    weldObj.weldCondition = "";
                    weldObj['Next_Step'] = (data['Next_Step'] !== undefined && data['Next_Step'] !== '') ? data['Next_Step'] : 'RT remarks';
                    weldObj[commonFunc.weldWidgetIds.status] = "";
                    weldObj.displayName[statusIndex][commonFunc.weldWidgetIds.status] = "";
                } else {
                    weldObj.weldCondition = commonFunc.WeldStatuses.needRepair;
                    weldObj[commonFunc.weldWidgetIds.status] = commonFunc.WeldStatuses.needRepair;
                    weldObj.displayName[statusIndex][commonFunc.weldWidgetIds.status] = commonFunc.WeldStatuses.needRepair;
                }

                await db.collection('SteelWelding')
                    .updateOne({ _id: weldObj._id }, { $set: weldObj }, { session });

                const formsData = await db.collection('Activityforms')
                    .findOne(
                        { _id: ObjectId.createFromHexString(commonFunc.forms.Weldrepair.formId) },
                        { projection: { displayField: 1 }, session }
                    );

                let displayField = formsData.displayField.map(field => {
                    let displayObj = {};
                    displayObj[field.label] = data[field.id] || "";
                    return displayObj;
                });

                data['displayName'] = displayField;
                data['projectName'] = data.projectName;
                data['projectId'] = ObjectId.createFromHexString(data['projectId']);
                data['formId'] = ObjectId.createFromHexString(data['formId']);

                const mergedData = await mergeDataWithDefaults(data, dbData.ActivityWeldingrepairactivity);
                const insertResult = await db.collection('ActivityWeldingrepairactivity')
                    .insertOne(mergedData, { session });

                if (!insertResult.acknowledged) {
                    // Insert fail => abort
                    await session.abortTransaction();
                    hasTransactionEnded = true;
                    session.endSession();
                    return callback({
                        status: 500,
                        message: "Failed to insert the document"
                    });
                }

                await db.collection('ActivityWeldingrepairactivity')
                    .updateOne(
                        { _id: insertResult.insertedId },
                        { $set: { recordId: insertResult.insertedId.toString() } },
                        { session }
                    );

                // Commit => success
                await session.commitTransaction();
                hasTransactionEnded = true;
                session.endSession();
                return callback({
                    status: 200,
                    recordId: insertResult.insertedId,
                    message: "Activity Created Successfully"
                });
            }

            // ================================== DPT ==================================
            case commonFunc.forms.DPT.formId: {
                const JointNo = data[commonFunc.ndtPtWidgetIds.jointNo];
                const weldObj = await db.collection('SteelWelding')
                    .findOne(
                        {
                            "Weld Joint Number": JointNo,
                            $or: [
                                { projectId: ObjectId.createFromHexString(data?.projectId) },
                                { projectId: data?.projectId }
                            ]
                        },
                        { session }
                    );

                const existingPT = await db.collection('ActivityNDTPTOptional')
                    .find({ "Id_4255312805": JointNo, "projectId": ObjectId.createFromHexString(data.projectId) }, { session })
                    .toArray();

                if (existingPT.length > 0) {
                    // Already submitted => abort
                    await session.abortTransaction();
                    hasTransactionEnded = true;
                    session.endSession();
                    return callback({
                        message: "NDT PT has already been submitted for this Joint No",
                        status: 500,
                    });
                }

                if (data['weldRecordId']) {
                    const result = await findMatchingPropertyAndCheckDB(data, data['weldRecordId']);
                    if (result) {
                        data['isIgnored'] = true;
                    }
                }

                if (!weldObj) {
                    // Not found => abort
                    await session.abortTransaction();
                    hasTransactionEnded = true;
                    session.endSession();
                    return callback({ status: 500, message: "No welds Found" });
                }

                // Found => proceed
                const today = new Date();
                const date = `${today.getDate()}-${today.getMonth() + 1}-${today.getFullYear()}`;
                weldObj["ndtPt"] = date;

                await db.collection('SteelWelding')
                    .updateOne({ _id: weldObj._id }, { $set: weldObj }, { session });

                const formsData = await db.collection('Activityforms')
                    .findOne(
                        { _id: ObjectId.createFromHexString(commonFunc.forms.DPT.formId) },
                        { projection: { displayField: 1 }, session }
                    );

                let displayField = formsData.displayField.map(field => {
                    let displayObj = {};
                    displayObj[field.label] = data[field.id] || "";
                    return displayObj;
                });

                data['displayName'] = displayField;
                data['projectName'] = data.projectName;
                data['projectId'] = ObjectId.createFromHexString(data['projectId']);
                data['formId'] = ObjectId.createFromHexString(data['formId']);

                const mergedData = await mergeDataWithDefaults(data, dbData.ActivityNDTPTOptional);
                const insertResult = await db.collection('ActivityNDTPTOptional')
                    .insertOne(mergedData, { session });

                if (!insertResult.acknowledged) {
                    // Insert fail => abort
                    await session.abortTransaction();
                    hasTransactionEnded = true;
                    session.endSession();
                    return callback({
                        status: 500,
                        message: "Failed to insert the document"
                    });
                }

                await db.collection('ActivityNDTPTOptional')
                    .updateOne(
                        { _id: insertResult.insertedId },
                        { $set: { recordId: insertResult.insertedId.toString() } },
                        { session }
                    );

                // Commit => success
                await session.commitTransaction();
                hasTransactionEnded = true;
                session.endSession();
                return callback({
                    status: 200,
                    recordId: insertResult.insertedId,
                    message: "Activity Created Successfully"
                });
            }

            // =============================== LOWERING ===============================
            case commonFunc.forms.Lowering.formId: {
                const today = new Date();
                const date = `${today.getDate()}-${today.getMonth() + 1}-${today.getFullYear()}`;
                let array = await getParsedJSON(data[commonFunc.loweringWidgetIds.weldJointNumber]);
                const weldFindQuery = {
                    projectId: ObjectId.createFromHexString(data.projectId),
                    [commonFunc.weldWidgetIds.weldJointNumber]: { $in: array }
                };

                const existingLowering = await db.collection('ActivityLowering')
                    .find({ "Id_2736750530": weldFindQuery, "projectId": ObjectId.createFromHexString(data.projectId) }, { session })
                    .toArray();

                if (data['weldRecordId']) {
                    const result = await findMatchingPropertyAndCheckDB(data, data['weldRecordId']);
                    if (result) {
                        data['isIgnored'] = true;
                    }
                }

                if (existingLowering.length > 0) {
                    // Already lowering => abort
                    await session.abortTransaction();
                    hasTransactionEnded = true;
                    session.endSession();
                    return callback({
                        message: "Lowering has already been submitted for this Joint No",
                        status: 500,
                    });
                }

                const updatedWelds = await db.collection('SteelWelding')
                    .updateMany(weldFindQuery, { $set: { lowering: date } }, { session });

                if (updatedWelds.matchedCount === 0) {
                    // Not found => abort
                    await session.abortTransaction();
                    hasTransactionEnded = true;
                    session.endSession();
                    return callback({ status: 500, message: "Weld not found" });
                }

                // Found => proceed
                const formsData = await db.collection('Activityforms')
                    .findOne(
                        { _id: ObjectId.createFromHexString(commonFunc.forms.Lowering.formId) },
                        { projection: { displayField: 1 }, session }
                    );

                let displayField = formsData.displayField.map(field => {
                    let displayObj = {};
                    displayObj[field.label] = data[field.id] || "";
                    return displayObj;
                });

                data['displayName'] = displayField;
                data['projectName'] = data.projectName;
                data['projectId'] = ObjectId.createFromHexString(data['projectId']);
                data[commonFunc.loweringWidgetIds.weldJointNumber] = (data[commonFunc.loweringWidgetIds.weldJointNumber]);
                data['formId'] = ObjectId.createFromHexString(data['formId']);

                const mergedData = await mergeDataWithDefaults(data, dbData.ActivityLowering);
                const insertResult = await db.collection('ActivityLowering')
                    .insertOne(mergedData, { session });

                if (!insertResult.acknowledged) {
                    // Insert fail => abort
                    await session.abortTransaction();
                    hasTransactionEnded = true;
                    session.endSession();
                    return callback({
                        status: 500,
                        message: "Failed to insert the document"
                    });
                }

                await db.collection('ActivityLowering')
                    .updateOne(
                        { _id: insertResult.insertedId },
                        { $set: { recordId: insertResult.insertedId.toString() } },
                        { session }
                    );

                // Commit => success
                await session.commitTransaction();
                hasTransactionEnded = true;
                session.endSession();
                return callback({
                    status: 200,
                    recordId: insertResult.insertedId,
                    message: "Activity Created Successfully"
                });
            }

            // =============================== HYDROTEST ===============================
            case commonFunc.forms.Hydrotest.formId: {
                const today = new Date();
                const date = `${today.getDate()}-${today.getMonth() + 1}-${today.getFullYear()}`;
                let array = await getParsedJSON(data[commonFunc.hydrotestWidgetIds.weldJointNumber]);
                const weldFindQuery = {
                    projectId: ObjectId.createFromHexString(data.projectId),
                    [commonFunc.weldWidgetIds.weldJointNumber]: { $in: array }
                };

                // You had commented out the existing check for duplicates

                if (data['weldRecordId']) {
                    const result = await findMatchingPropertyAndCheckDB(data, data['weldRecordId']);
                    if (result) {
                        data['isIgnored'] = true;
                    }
                }

                const updatedWelds = await db.collection('SteelWelding')
                    .updateOne(weldFindQuery, { $set: { hydrotest: date } }, { session });

                if (updatedWelds.matchedCount === 0) {
                    // Not found => abort
                    await session.abortTransaction();
                    hasTransactionEnded = true;
                    session.endSession();
                    return callback({ status: 500, message: "Weld Data not found" });
                }

                // Found => proceed
                const formsData = await db.collection('Activityforms')
                    .findOne(
                        { _id: ObjectId.createFromHexString(commonFunc.forms.Hydrotest.formId) },
                        { projection: { displayField: 1 }, session }
                    );

                let displayField = formsData.displayField.map(field => {
                    let displayObj = {};
                    displayObj[field.label] = data[field.id] || "";
                    return displayObj;
                });

                data['displayName'] = displayField;
                data['projectName'] = data.projectName;
                data['projectId'] = ObjectId.createFromHexString(data['projectId']);
                data['formId'] = ObjectId.createFromHexString(data['formId']);
                data[commonFunc.hydrotestWidgetIds.weldJointNumber] = (data[commonFunc.hydrotestWidgetIds.weldJointNumber]);

                const mergedData = await mergeDataWithDefaults(data, dbData.ActivityHydrotest);
                const insertResult = await db.collection('ActivityHydrotest')
                    .insertOne(mergedData, { session });

                if (!insertResult.acknowledged) {
                    // Insert fail => abort
                    await session.abortTransaction();
                    hasTransactionEnded = true;
                    session.endSession();
                    return callback({
                        status: 500,
                        message: "Failed to insert the document"
                    });
                }

                await db.collection('ActivityHydrotest')
                    .updateOne(
                        { _id: insertResult.insertedId },
                        { $set: { recordId: insertResult.insertedId.toString() } },
                        { session }
                    );

                // Commit => success
                await session.commitTransaction();
                hasTransactionEnded = true;
                session.endSession();
                return callback({
                    status: 200,
                    recordId: insertResult.insertedId,
                    message: "Activity Created Successfully"
                });
            }

            // =============================== CROSSINGS ===============================
            // case commonFunc.forms.Crossings.formId: {
            //     const today = new Date();
            //     const date = `${today.getDate()}-${today.getMonth() + 1}-${today.getFullYear()}`;
            //     let array = await getParsedJSON(data[commonFunc.crossingTestWidgetIds.weldJointNumber]);
            //     const weldFindQuery = {
            //         projectId: ObjectId.createFromHexString(data.projectId),
            //         [commonFunc.weldWidgetIds.weldJointNumber]: { $in: array }
            //     };

            //     const crossingType = data[commonFunc.crossingTestWidgetIds.TypeofCrossing];
            //     let preHydroTestDate = data[commonFunc.crossingTestWidgetIds.preHydroDate];
            //     const hydrodate = new Date(preHydroTestDate);
            //     preHydroTestDate = `${hydrodate.getDate()}-${hydrodate.getMonth() + 1}-${hydrodate.getFullYear()}`;
            //     const preHydroTestReportNo = data[commonFunc.crossingTestWidgetIds.preHydroReportNo];
            //     let startPoint = data[commonFunc.crossingTestWidgetIds.startPoint];
            //     let endPoint = data[commonFunc.crossingTestWidgetIds.endPoint];

            //     data[commonFunc.crossingTestWidgetIds.weldJointNumber] =
            //         (data[commonFunc.crossingTestWidgetIds.weldJointNumber]);

            //     if (startPoint && endPoint) {
            //         // With geometry => update assetnetworks
            //         startPoint = startPoint.split(",").reverse();
            //         endPoint = endPoint.split(",").reverse();
            //         const coordinates = [startPoint, endPoint];

            //         const crossingsGeodata = { ...commonFunc.crossingsGeoData };
            //         crossingsGeodata.geometry.coordinates = coordinates;
            //         crossingsGeodata.properties.formId = ObjectId.createFromHexString(data.formId);
            //         crossingsGeodata.properties.projectId = ObjectId.createFromHexString(data.projectId);
            //         crossingsGeodata.properties.projectName = data.projectName;
            //         crossingsGeodata.properties.recordId = data._id ? data._id : data.recordId;
            //         crossingsGeodata.date = today;
            //         data["geoData"] = crossingsGeodata;

            //         await db.collection('assetnetworks')
            //             .findOneAndUpdate(
            //                 {
            //                     "properties.formId": data.geoData.properties.formId,
            //                     "properties.recordId": data.geoData.properties.recordId,
            //                     "properties.projectId": data.geoData.properties.projectId,
            //                     "properties.projectName": data.geoData.properties.projectName
            //                 },
            //                 { $set: crossingsGeodata },
            //                 { upsert: true, session }
            //             );

            //         const updatedWelds = await db.collection('SteelWelding')
            //             .updateMany(
            //                 weldFindQuery,
            //                 {
            //                     $set: {
            //                         crossings: date,
            //                         crossingDetails: crossingType,
            //                         preHydroDate: preHydroTestDate,
            //                         preHydroReportNo: preHydroTestReportNo
            //                     }
            //                 },
            //                 { session }
            //             );

            //         if (updatedWelds.matchedCount === 0) {
            //             // Not found => abort
            //             await session.abortTransaction();
            //             hasTransactionEnded = true;
            //             session.endSession();
            //             return callback({ status: 500, message: "Welding not found" });
            //         }

            //         // Found => proceed
            //         const formsData = await db.collection('Activityforms')
            //             .findOne(
            //                 { _id: ObjectId.createFromHexString(commonFunc.forms.Crossings.formId) },
            //                 { projection: { displayField: 1 }, session }
            //             );

            //         let displayField = formsData.displayField.map(field => {
            //             let displayObj = {};
            //             displayObj[field.label] = data[field.id] || "";
            //             return displayObj;
            //         });

            //         data['displayName'] = displayField;
            //         data['projectName'] = data.projectName;
            //         data['projectId'] = ObjectId.createFromHexString(data['projectId']);
            //         data['formId'] = ObjectId.createFromHexString(data['formId']);

            //         const mergedData = await mergeDataWithDefaults(data, dbData.ActivityCrossings);
            //         const insertResult = await db.collection('ActivityCrossings')
            //             .insertOne(mergedData, { session });

            //         if (!insertResult.acknowledged) {
            //             // Insert fail => abort
            //             await session.abortTransaction();
            //             hasTransactionEnded = true;
            //             session.endSession();
            //             return callback({
            //                 status: 500,
            //                 message: "Failed to insert the document"
            //             });
            //         }

            //         await db.collection('ActivityCrossings')
            //             .updateOne(
            //                 { _id: insertResult.insertedId },
            //                 {
            //                     $set: {
            //                         recordId: insertResult.insertedId.toString(),
            //                         "geoData.properties.recordId": insertResult.insertedId
            //                     }
            //                 },
            //                 { session }
            //             );

            //         // Commit => success
            //         await session.commitTransaction();
            //         hasTransactionEnded = true;
            //         session.endSession();
            //         return callback({
            //             status: 200,
            //             recordId: insertResult.insertedId,
            //             message: "Activity Created Successfully"
            //         });
            //     } else {
            //         // No geometry => just update weld
            //         const updatedWelds = await db.collection('SteelWelding')
            //             .updateMany(
            //                 weldFindQuery,
            //                 {
            //                     $set: {
            //                         crossings: date,
            //                         crossingDetails: crossingType,
            //                         preHydroDate: preHydroTestDate,
            //                         preHydroReportNo: preHydroTestReportNo
            //                     }
            //                 },
            //                 { session }
            //             );

            //         if (updatedWelds.matchedCount === 0) {
            //             // Not found => abort
            //             await session.abortTransaction();
            //             hasTransactionEnded = true;
            //             session.endSession();
            //             return callback(commonFunc.errorCallback);
            //         }

            //         // Found => proceed
            //         const formsData = await db.collection('Activityforms')
            //             .findOne(
            //                 { _id: ObjectId.createFromHexString(commonFunc.forms.Crossings.formId) },
            //                 { projection: { displayField: 1 }, session }
            //             );

            //         let displayField = formsData.displayField.map(field => {
            //             let displayObj = {};
            //             displayObj[field.label] = data[field.id] || "";
            //             return displayObj;
            //         });

            //         data['displayName'] = displayField;
            //         data['projectName'] = data.projectName;
            //         data['projectId'] = ObjectId.createFromHexString(data['projectId']);
            //         data['formId'] = ObjectId.createFromHexString(data['formId']);

            //         const mergedData = await mergeDataWithDefaults(data, dbData.ActivityCrossings);
            //         const insertResult = await db.collection('ActivityCrossings')
            //             .insertOne(mergedData, { session });

            //         if (!insertResult.acknowledged) {
            //             // Insert fail => abort
            //             await session.abortTransaction();
            //             hasTransactionEnded = true;
            //             session.endSession();
            //             return callback({
            //                 status: 500,
            //                 message: "Failed to insert the document"
            //             });
            //         }

            //         await db.collection('ActivityCrossings')
            //             .updateOne(
            //                 { _id: insertResult.insertedId },
            //                 {
            //                     $set: {
            //                         recordId: insertResult.insertedId.toString(),
            //                         "geoData.properties.recordId": insertResult.insertedId.toString()
            //                     }
            //                 },
            //                 { session }
            //             );

            //         // Commit => success
            //         await session.commitTransaction();
            //         hasTransactionEnded = true;
            //         session.endSession();
            //         return callback({
            //             status: 200,
            //             recordId: insertResult.insertedId,
            //             message: "Activity Created Successfully"
            //         });
            //     }
            // }//uncomment this if previous does not work






















            // case commonFunc.forms.Crossings.formId: {
            //     const today = new Date();
            //     const date = `${today.getDate()}-${today.getMonth() + 1}-${today.getFullYear()}`;
            //     // console.log(data[commonFunc.crossingTestWidgetIds.weldJointNumber],"---------");
            //     let array = await getParsedJSON(data[commonFunc.crossingTestWidgetIds.weldJointNumber]);
            //     // console.log(array,"---------");
            //     const weldFindQuery = {
            //         projectId: ObjectId.createFromHexString(data.projectId),
            //         [commonFunc.weldWidgetIds.weldJointNumber]: { $in: array }
            //     };

            //     const crossingType = data[commonFunc.crossingTestWidgetIds.TypeofCrossing];
            //     let preHydroTestDate = data[commonFunc.crossingTestWidgetIds.preHydroDate];
            //     const hydrodate = new Date(preHydroTestDate);
            //     preHydroTestDate = `${hydrodate.getDate()}-${hydrodate.getMonth() + 1}-${hydrodate.getFullYear()}`;
            //     const preHydroTestReportNo = data[commonFunc.crossingTestWidgetIds.preHydroReportNo];
            //     let startPoint = data[commonFunc.crossingTestWidgetIds.startPoint];
            //     let endPoint = data[commonFunc.crossingTestWidgetIds.endPoint];
            //     let startPointOffset = data[commonFunc.crossingTestWidgetIds.startPointOffset];
            //     let endPointOffset = data[commonFunc.crossingTestWidgetIds.endPointOffset];
            //     let startPointOffsetDistance = data[commonFunc.crossingTestWidgetIds.startPointOffsetDistance];
            //     let endPointOffsetDistance = data[commonFunc.crossingTestWidgetIds.endPointOffsetDistance];
            //     let startPointOffsetTrueBearing = data[commonFunc.crossingTestWidgetIds.startPointOffsetTrueBearing];
            //     let endPointOffsetTrueBearing = data[commonFunc.crossingTestWidgetIds.endPointOffsetTrueBearing];

            //     // Parse weldJointNumber if needed
            //     data[commonFunc.crossingTestWidgetIds.weldJointNumber] =
            //         (data[commonFunc.crossingTestWidgetIds.weldJointNumber]);

            //     if (startPoint && endPoint) {
            //         // =============================
            //         // GEOMETRY EXISTS: First update welds, then insert, then update assetnetworks
            //         // =============================

            //         // Process coordinates for geoData
            //         startPoint = startPoint.split(",").map(Number);
            //         endPoint = endPoint.split(",").map(Number);
            //         const coordinates = [startPoint, endPoint];

            //         // Create the initial geoData payload WITHOUT recordId (to be updated later)
            //         let crossingsGeodata = { ...commonFunc.crossingsGeoData };
            //         crossingsGeodata.geometry.coordinates = coordinates;
            //         crossingsGeodata.properties.formId = ObjectId.createFromHexString(data.formId);
            //         crossingsGeodata.properties.projectId = ObjectId.createFromHexString(data.projectId);
            //         crossingsGeodata.properties.projectName = data.projectName;
            //         crossingsGeodata.properties.fromName = "Crossings";
            //         // We'll update recordId after insertion
            //         crossingsGeodata.date = today;
            //         data["geoData"] = crossingsGeodata;

            //         // Update SteelWelding documents
            //         const updatedWelds = await db.collection('SteelWelding')
            //             .updateMany(
            //                 weldFindQuery,
            //                 {
            //                     $set: {
            //                         crossings: date,
            //                         crossingDetails: crossingType,
            //                         preHydroDate: preHydroTestDate,
            //                         preHydroReportNo: preHydroTestReportNo,
            //                         showTagMarker: false
            //                     }
            //                 },
            //                 { session }
            //             );

            //         if (updatedWelds.matchedCount === 0) {
            //             // Not found => abort
            //             await session.abortTransaction();
            //             hasTransactionEnded = true;
            //             session.endSession();
            //             return callback({ status: 500, message: "Welding not found" });
            //         }

            //         // Prepare the document for insertion into ActivityCrossings
            //         const formsData = await db.collection('Activityforms')
            //             .findOne(
            //                 { _id: ObjectId.createFromHexString(commonFunc.forms.Crossings.formId) },
            //                 { projection: { displayField: 1 }, session }
            //             );

            //         let displayField = formsData.displayField.map(field => {
            //             let displayObj = {};
            //             displayObj[field.label] = data[field.id] || "";
            //             return displayObj;
            //         });
            //         data['displayName'] = displayField;
            //         data['projectName'] = data.projectName;
            //         data['projectId'] = ObjectId.createFromHexString(data['projectId']);
            //         data['formId'] = ObjectId.createFromHexString(data['formId']);

            //         // Merge with default data and insert into ActivityCrossings
            //         const mergedData = await mergeDataWithDefaults(data, dbData.ActivityCrossings);
            //         const insertResult = await db.collection('ActivityCrossings')
            //             .insertOne(mergedData, { session });

            //         if (!insertResult.acknowledged) {
            //             // Insert failed => abort
            //             await session.abortTransaction();
            //             hasTransactionEnded = true;
            //             session.endSession();
            //             return callback({
            //                 status: 500,
            //                 message: "Failed to insert the document"
            //             });
            //         }

            //         // Update the inserted ActivityCrossings document with recordId using the insertedId
            //         await db.collection('ActivityCrossings')
            //             .updateOne(
            //                 { _id: insertResult.insertedId },
            //                 {
            //                     $set: {
            //                         recordId: insertResult.insertedId,
            //                         "geoData.properties.recordId": new ObjectId(insertResult.insertedId)
            //                     }
            //                 },
            //                 { session }
            //             );

            //         // Now update assetnetworks using the insertedId in the geoData payload
            //         data.geoData.properties.recordId = insertResult.insertedId;
            //         await db.collection('assetnetworks')
            //             .findOneAndUpdate(
            //                 {
            //                     "properties.formId": data.geoData.properties.formId,
            //                     "properties.recordId": data.geoData.properties.recordId,
            //                     "properties.projectId": data.geoData.properties.projectId,
            //                     "properties.projectName": data.geoData.properties.projectName
            //                 },
            //                 { $set: data.geoData },
            //                 { upsert: true, session }
            //             );

            //         // Commit transaction and return success callback
            //         await session.commitTransaction();
            //         hasTransactionEnded = true;
            //         session.endSession();
            //         return callback({
            //             status: 200,
            //             recordId: insertResult.insertedId,
            //             message: "Activity Created Successfully"
            //         });
            //     }
            //     else if (startPointOffset && endPointOffset) {
            //         startPointOffset = startPointOffset.split(",").map(Number);
            //         endPointOffset = endPointOffset.split(",").map(Number);
            //         const coordinates = [startPointOffset, endPointOffset];
            //         let crossingsGeodata = { ...commonFunc.crossingsGeoData };
            //         crossingsGeodata.geometry.coordinates = coordinates;
            //         crossingsGeodata.properties.formId = ObjectId.createFromHexString(data.formId);
            //         crossingsGeodata.properties.projectId = ObjectId.createFromHexString(data.projectId);
            //         crossingsGeodata.properties.projectName = data.projectName;
            //         crossingsGeodata.properties.geoTagType = "Offset";
            //         crossingsGeodata.properties.fromName = "Crossings";
            //         // We'll update recordId after insertion
            //         crossingsGeodata.date = today;
            //         data["geoData"] = crossingsGeodata;
            //         // Update SteelWelding documents
            //         const updatedWelds = await db.collection('SteelWelding')
            //             .updateMany(
            //                 weldFindQuery,
            //                 {
            //                     $set: {
            //                         crossings: date,
            //                         crossingDetails: crossingType,
            //                         preHydroDate: preHydroTestDate,
            //                         preHydroReportNo: preHydroTestReportNo
            //                     }
            //                 },
            //                 { session }
            //             );

            //         if (updatedWelds.matchedCount === 0) {
            //             // Not found => abort
            //             await session.abortTransaction();
            //             hasTransactionEnded = true;
            //             session.endSession();
            //             return callback({ status: 500, message: "Welding not found" });
            //         }

            //         // Prepare the document for insertion into ActivityCrossings
            //         const formsData = await db.collection('Activityforms')
            //             .findOne(
            //                 { _id: ObjectId.createFromHexString(commonFunc.forms.Crossings.formId) },
            //                 { projection: { displayField: 1 }, session }
            //             );

            //         let displayField = formsData.displayField.map(field => {
            //             let displayObj = {};
            //             displayObj[field.label] = data[field.id] || "";
            //             return displayObj;
            //         });
            //         data['displayName'] = displayField;
            //         data['projectName'] = data.projectName;
            //         data['projectId'] = ObjectId.createFromHexString(data['projectId']);
            //         data['formId'] = ObjectId.createFromHexString(data['formId']);

            //         // Merge with default data and insert into ActivityCrossings
            //         const mergedData = await mergeDataWithDefaults(data, dbData.ActivityCrossings);
            //         const insertResult = await db.collection('ActivityCrossings')
            //             .insertOne(mergedData, { session });

            //         if (!insertResult.acknowledged) {
            //             // Insert failed => abort
            //             await session.abortTransaction();
            //             hasTransactionEnded = true;
            //             session.endSession();
            //             return callback({
            //                 status: 500,
            //                 message: "Failed to insert the document"
            //             });
            //         }

            //         // Update the inserted ActivityCrossings document with recordId using the insertedId
            //         await db.collection('ActivityCrossings')
            //             .updateOne(
            //                 { _id: insertResult.insertedId },
            //                 {
            //                     $set: {
            //                         recordId: insertResult.insertedId,
            //                         "geoData.properties.recordId": new ObjectId(insertResult.insertedId)
            //                     }
            //                 },
            //                 { session }
            //             );

            //         // Now update assetnetworks using the insertedId in the geoData payload
            //         data.geoData.properties.recordId = insertResult.insertedId;
            //         await db.collection('assetnetworks')
            //             .findOneAndUpdate(
            //                 {
            //                     "properties.formId": data.geoData.properties.formId,
            //                     "properties.recordId": data.geoData.properties.recordId,
            //                     "properties.projectId": data.geoData.properties.projectId,
            //                     "properties.projectName": data.geoData.properties.projectName
            //                 },
            //                 { $set: data.geoData },
            //                 { upsert: true, session }
            //             );

            //         // Commit transaction and return success callback
            //         await session.commitTransaction();
            //         hasTransactionEnded = true;
            //         session.endSession();
            //         return callback({
            //             status: 200,
            //             recordId: insertResult.insertedId,
            //             message: "Activity Created Successfully"
            //         });
            //     }
            //     else {
            //         const updatedWelds = await db.collection('SteelWelding')
            //             .updateMany(
            //                 weldFindQuery,
            //                 {
            //                     $set: {
            //                         crossings: date,
            //                         crossingDetails: crossingType,
            //                         preHydroDate: preHydroTestDate,
            //                         preHydroReportNo: preHydroTestReportNo
            //                     }
            //                 },
            //                 { session }
            //             );

            //         if (updatedWelds.matchedCount === 0) {
            //             // Not found => abort
            //             await session.abortTransaction();
            //             hasTransactionEnded = true;
            //             session.endSession();
            //             return callback(commonFunc.errorCallback);
            //         }

            //         const formsData = await db.collection('Activityforms')
            //             .findOne(
            //                 { _id: ObjectId.createFromHexString(commonFunc.forms.Crossings.formId) },
            //                 { projection: { displayField: 1 }, session }
            //             );

            //         let displayField = formsData.displayField.map(field => {
            //             let displayObj = {};
            //             displayObj[field.label] = data[field.id] || "";
            //             return displayObj;
            //         });

            //         data['displayName'] = displayField;
            //         data['projectName'] = data.projectName;
            //         data['projectId'] = ObjectId.createFromHexString(data['projectId']);
            //         data['formId'] = ObjectId.createFromHexString(data['formId']);

            //         const mergedData = await mergeDataWithDefaults(data, dbData.ActivityCrossings);
            //         const insertResult = await db.collection('ActivityCrossings')
            //             .insertOne(mergedData, { session });

            //         if (!insertResult.acknowledged) {
            //             // Insert failed => abort
            //             await session.abortTransaction();
            //             hasTransactionEnded = true;
            //             session.endSession();
            //             return callback({
            //                 status: 500,
            //                 message: "Failed to insert the document"
            //             });
            //         }

            //         await db.collection('ActivityCrossings')
            //             .updateOne(
            //                 { _id: insertResult.insertedId },
            //                 {
            //                     $set: {
            //                         recordId: insertResult.insertedId.toString(),
            //                         "geoData.properties.recordId": insertResult.insertedId.toString()
            //                     }
            //                 },
            //                 { session }
            //             );

            //         // Commit transaction and return success callback
            //         await session.commitTransaction();
            //         hasTransactionEnded = true;
            //         session.endSession();
            //         return callback({
            //             status: 200,
            //             recordId: insertResult.insertedId,
            //             message: "Activity Created Successfully"
            //         });
            //     }
            // }



























            //    case commonFunc.forms.Crossings.formId: {
            //     const today = new Date();
            //     const date = `${today.getDate()}-${today.getMonth() + 1}-${today.getFullYear()}`;

            //     // Parse weldJointNumber if needed
            //     let array = await getParsedJSON(data[commonFunc.crossingTestWidgetIds.weldJointNumber]);
            //     data[commonFunc.crossingTestWidgetIds.weldJointNumber] = array;

            //     if (data['weldRecordId']) {
            //         const result = await findMatchingPropertyAndCheckDB(data, data['weldRecordId']);
            //         if (result) {
            //             data['isIgnored'] = true;
            //         }
            //     }

            //     const weldFindQuery = {
            //         projectId: ObjectId.createFromHexString(data.projectId),
            //         [commonFunc.weldWidgetIds.weldJointNumber]: { $in: array }
            //     };

            //     const crossingType = data[commonFunc.crossingTestWidgetIds.TypeofCrossing];
            //     let preHydroTestDate = data[commonFunc.crossingTestWidgetIds.preHydroDate];
            //     const hydrodate = new Date(preHydroTestDate);
            //     preHydroTestDate = `${hydrodate.getDate()}-${hydrodate.getMonth() + 1}-${hydrodate.getFullYear()}`;
            //     const preHydroTestReportNo = data[commonFunc.crossingTestWidgetIds.preHydroReportNo];

            //     // Get main coordinates (for non-offset)
            //     let startPoint = data[commonFunc.crossingTestWidgetIds.startPoint];
            //     let endPoint = data[commonFunc.crossingTestWidgetIds.endPoint];
            //     // And for offset variant
            //     let startPointOffset = data[commonFunc.crossingTestWidgetIds.startPointOffset];
            //     let endPointOffset = data[commonFunc.crossingTestWidgetIds.endPointOffset];

            //     // ----------------------------------------------------------------
            //     // Helper: Haversine distance calculator (returns distance in KM)
            //     // ----------------------------------------------------------------
            //     const haversineDistance = (coord1, coord2) => {
            //         const toRad = (value) => (value * Math.PI) / 180;
            //         const R = 6371; // Earth's radius in KM
            //         const lat1 = toRad(coord1[1]);
            //         const lon1 = toRad(coord1[0]);
            //         const lat2 = toRad(coord2[1]);
            //         const lon2 = toRad(coord2[0]);
            //         const dLat = lat2 - lat1;
            //         const dLon = lon2 - lon1;
            //         const a =
            //             Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            //             Math.cos(lat1) * Math.cos(lat2) *
            //             Math.sin(dLon / 2) * Math.sin(dLon / 2);
            //         const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
            //         return R * c;
            //     };

            //     // --- Non-Offset Case ---
            //     if (startPoint && endPoint) {
            //         startPoint = startPoint.split(",").map(Number);
            //         endPoint = endPoint.split(",").map(Number);
            //         const coordinates = [startPoint, endPoint];

            //         // Build the initial geoData payload
            //         let crossingsGeodata = { ...commonFunc.crossingsGeoData };
            //         crossingsGeodata.geometry.coordinates = coordinates;
            //         crossingsGeodata.properties.formId = ObjectId.createFromHexString(data.formId);
            //         crossingsGeodata.properties.projectId = ObjectId.createFromHexString(data.projectId);
            //         crossingsGeodata.properties.projectName = data.projectName;
            //         crossingsGeodata.properties.fromName = "Crossings";
            //         crossingsGeodata.date = today;

            //         // Build referenceCoordinates for start and end points
            //         let referenceCoordinates = [];
            //         // Start point references
            //         if (
            //             data[commonFunc.crossingTestWidgetIds.R1StartPoint] &&
            //             data[commonFunc.crossingTestWidgetIds.R1ReferenceStartPoint] &&
            //             data[commonFunc.crossingTestWidgetIds.R2StartPoint] &&
            //             data[commonFunc.crossingTestWidgetIds.R2ReferenceStartPoint] &&
            //             data[commonFunc.crossingTestWidgetIds.R3StartPoint] &&
            //             data[commonFunc.crossingTestWidgetIds.R3ReferenceStartPoint]
            //         ) {
            //             const startRefs = [
            //                 {
            //                     coordinate: data[commonFunc.crossingTestWidgetIds.R1StartPoint].split(",").map(Number),
            //                     distance: haversineDistance(startPoint, data[commonFunc.crossingTestWidgetIds.R1StartPoint].split(",").map(Number)),
            //                     source: data[commonFunc.crossingTestWidgetIds.R1ReferenceStartPoint]
            //                 },
            //                 {
            //                     coordinate: data[commonFunc.crossingTestWidgetIds.R2StartPoint].split(",").map(Number),
            //                     distance: haversineDistance(startPoint, data[commonFunc.crossingTestWidgetIds.R2StartPoint].split(",").map(Number)),
            //                     source: data[commonFunc.crossingTestWidgetIds.R2ReferenceStartPoint]
            //                 },
            //                 {
            //                     coordinate: data[commonFunc.crossingTestWidgetIds.R3StartPoint].split(",").map(Number),
            //                     distance: haversineDistance(startPoint, data[commonFunc.crossingTestWidgetIds.R3StartPoint].split(",").map(Number)),
            //                     source: data[commonFunc.crossingTestWidgetIds.R3ReferenceStartPoint]
            //                 }
            //             ];
            //             referenceCoordinates.push({
            //                 mainCoordinate: startPoint,
            //                 references: startRefs
            //             });
            //             console.log(startRefs,"startRefs");
            //         }
            //         // End point references
            //         if (
            //             data[commonFunc.crossingTestWidgetIds.R1EndPoint] &&
            //             data[commonFunc.crossingTestWidgetIds.R1ReferenceEndPoint] &&
            //             data[commonFunc.crossingTestWidgetIds.R2EndPoint] &&
            //             data[commonFunc.crossingTestWidgetIds.R2ReferenceEndPoint] &&
            //             data[commonFunc.crossingTestWidgetIds.R3EndPoint] &&
            //             data[commonFunc.crossingTestWidgetIds.R3ReferenceEndPoint]
            //         ) {
            //             const endRefs = [
            //                 {
            //                     coordinate: data[commonFunc.crossingTestWidgetIds.R1EndPoint].split(",").map(Number),
            //                     distance: haversineDistance(endPoint, data[commonFunc.crossingTestWidgetIds.R1EndPoint].split(",").map(Number)),
            //                     source: data[commonFunc.crossingTestWidgetIds.R1ReferenceEndPoint]
            //                 },
            //                 {
            //                     coordinate: data[commonFunc.crossingTestWidgetIds.R2EndPoint].split(",").map(Number),
            //                     distance: haversineDistance(endPoint, data[commonFunc.crossingTestWidgetIds.R2EndPoint].split(",").map(Number)),
            //                     source: data[commonFunc.crossingTestWidgetIds.R2ReferenceEndPoint]
            //                 },
            //                 {
            //                     coordinate: data[commonFunc.crossingTestWidgetIds.R3EndPoint].split(",").map(Number),
            //                     distance: haversineDistance(endPoint, data[commonFunc.crossingTestWidgetIds.R3EndPoint].split(",").map(Number)),
            //                     source: data[commonFunc.crossingTestWidgetIds.R3ReferenceEndPoint]
            //                 }
            //             ];
            //             referenceCoordinates.push({
            //                 mainCoordinate: endPoint,
            //                 references: endRefs
            //             });
            //             console.log(endRefs,"endRefs");
            //         }
            //         crossingsGeodata.referenceCoordinates = referenceCoordinates;
            //         data["geoData"] = crossingsGeodata;

            //         // Update SteelWelding documents
            //         const updatedWelds = await db.collection('SteelWelding')
            //             .updateMany(
            //                 weldFindQuery,
            //                 {
            //                     $set: {
            //                         crossings: date,
            //                         crossingDetails: crossingType,
            //                         preHydroDate: preHydroTestDate,
            //                         preHydroReportNo: preHydroTestReportNo,
            //                         showTagMarker: false
            //                     }
            //                 },
            //                 { session }
            //             );

            //         if (updatedWelds.matchedCount === 0) {
            //             await session.abortTransaction();
            //             session.endSession();
            //             return callback({ status: 500, message: "Welding not found" });
            //         }

            //         // Prepare the document for insertion into ActivityCrossings
            //         const formsData = await db.collection('Activityforms')
            //             .findOne(
            //                 { _id: ObjectId.createFromHexString(commonFunc.forms.Crossings.formId) },
            //                 { projection: { displayField: 1 }, session }
            //             );

            //         let displayField = formsData.displayField.map(field => {
            //             let displayObj = {};
            //             displayObj[field.label] = data[field.id] || "";
            //             return displayObj;
            //         });
            //         data['displayName'] = displayField;
            //         data['projectName'] = data.projectName;
            //         data['projectId'] = ObjectId.createFromHexString(data['projectId']);
            //         data['formId'] = ObjectId.createFromHexString(data['formId']);

            //         const mergedData = await mergeDataWithDefaults(data, dbData.ActivityCrossings);
            //         const insertResult = await db.collection('ActivityCrossings')
            //             .insertOne(mergedData, { session });

            //         if (!insertResult.acknowledged) {
            //             await session.abortTransaction();
            //             session.endSession();
            //             return callback({ status: 500, message: "Failed to insert the document" });
            //         }

            //         await db.collection('ActivityCrossings')
            //             .updateOne(
            //                 { _id: insertResult.insertedId },
            //                 {
            //                     $set: {
            //                         recordId: insertResult.insertedId,
            //                         "geoData.properties.recordId": new ObjectId(insertResult.insertedId)
            //                     }
            //                 },
            //                 { session }
            //             );

            //         // Now update assetnetworks using the insertedId in the geoData payload
            //         data.geoData.properties.recordId = insertResult.insertedId;
            //         await db.collection('assetnetworks')
            //             .findOneAndUpdate(
            //                 {
            //                     "properties.formId": data.geoData.properties.formId,
            //                     "properties.recordId": data.geoData.properties.recordId,
            //                     "properties.projectId": data.geoData.properties.projectId,
            //                     "properties.projectName": data.geoData.properties.projectName
            //                 },
            //                 { $set: data.geoData },
            //                 { upsert: true, session }
            //             );

            //         await session.commitTransaction();
            //         session.endSession();
            //         return callback({
            //             status: 200,
            //             recordId: insertResult.insertedId,
            //             message: "Activity Created Successfully"
            //         });
            //     }
            //     // --- Offset Branch ---
            //     else if (startPointOffset && endPointOffset) {
            //         startPointOffset = startPointOffset.split(",").map(Number);
            //         endPointOffset = endPointOffset.split(",").map(Number);
            //         const coordinates = [startPointOffset, endPointOffset];
            //         let crossingsGeodata = { ...commonFunc.crossingsGeoData };
            //         crossingsGeodata.geometry.coordinates = coordinates;
            //         crossingsGeodata.properties.formId = ObjectId.createFromHexString(data.formId);
            //         crossingsGeodata.properties.projectId = ObjectId.createFromHexString(data.projectId);
            //         crossingsGeodata.properties.projectName = data.projectName;
            //         crossingsGeodata.properties.geoTagType = "Offset";
            //         crossingsGeodata.properties.fromName = "Crossings";
            //         crossingsGeodata.date = today;
            //         data["geoData"] = crossingsGeodata;

            //         // Build referenceCoordinates for offset branch using the same fields as above
            //         let referenceCoordinates = [];
            //         if (
            //             data[commonFunc.crossingTestWidgetIds.R1StartPoint] &&
            //             data[commonFunc.crossingTestWidgetIds.R1ReferenceStartPoint] &&
            //             data[commonFunc.crossingTestWidgetIds.R2StartPoint] &&
            //             data[commonFunc.crossingTestWidgetIds.R2ReferenceEndPoint] &&
            //             data[commonFunc.crossingTestWidgetIds.R3StartPoint] &&
            //             data[commonFunc.crossingTestWidgetIds.R3ReferenceEndPoint]
            //         ) {
            //             const startRefs = [
            //                 {
            //                     coordinate: data[commonFunc.crossingTestWidgetIds.R1StartPoint].split(",").map(Number),
            //                     distance: haversineDistance(startPointOffset, data[commonFunc.crossingTestWidgetIds.R1StartPoint].split(",").map(Number)),
            //                     source: data[commonFunc.crossingTestWidgetIds.R1ReferenceStartPoint]
            //                 },
            //                 {
            //                     coordinate: data[commonFunc.crossingTestWidgetIds.R2StartPoint].split(",").map(Number),
            //                     distance: haversineDistance(startPointOffset, data[commonFunc.crossingTestWidgetIds.R2StartPoint].split(",").map(Number)),
            //                     source: data[commonFunc.crossingTestWidgetIds.R2ReferenceEndPoint]
            //                 },
            //                 {
            //                     coordinate: data[commonFunc.crossingTestWidgetIds.R3StartPoint].split(",").map(Number),
            //                     distance: haversineDistance(startPointOffset, data[commonFunc.crossingTestWidgetIds.R3StartPoint].split(",").map(Number)),
            //                     source: data[commonFunc.crossingTestWidgetIds.R3ReferenceEndPoint]
            //                 }
            //             ];
            //             referenceCoordinates.push({
            //                 mainCoordinate: startPointOffset,
            //                 references: startRefs
            //             });
            //         }
            //         if (
            //             data[commonFunc.crossingTestWidgetIds.R1EndPoint] &&
            //             data[commonFunc.crossingTestWidgetIds.R1ReferenceEndPoint] &&
            //             data[commonFunc.crossingTestWidgetIds.R2EndPoint] &&
            //             data[commonFunc.crossingTestWidgetIds.R2ReferenceStartPoint] &&
            //             data[commonFunc.crossingTestWidgetIds.R3EndPoint] &&
            //             data[commonFunc.crossingTestWidgetIds.R3ReferenceStartPoint]
            //         ) {
            //             const endRefs = [
            //                 {
            //                     coordinate: data[commonFunc.crossingTestWidgetIds.R1EndPoint].split(",").map(Number),
            //                     distance: haversineDistance(endPointOffset, data[commonFunc.crossingTestWidgetIds.R1EndPoint].split(",").map(Number)),
            //                     source: data[commonFunc.crossingTestWidgetIds.R1ReferenceEndPoint]
            //                 },
            //                 {
            //                     coordinate: data[commonFunc.crossingTestWidgetIds.R2EndPoint].split(",").map(Number),
            //                     distance: haversineDistance(endPointOffset, data[commonFunc.crossingTestWidgetIds.R2EndPoint].split(",").map(Number)),
            //                     source: data[commonFunc.crossingTestWidgetIds.R2ReferenceStartPoint]
            //                 },
            //                 {
            //                     coordinate: data[commonFunc.crossingTestWidgetIds.R3EndPoint].split(",").map(Number),
            //                     distance: haversineDistance(endPointOffset, data[commonFunc.crossingTestWidgetIds.R3EndPoint].split(",").map(Number)),
            //                     source: data[commonFunc.crossingTestWidgetIds.R3ReferenceStartPoint]
            //                 }
            //             ];
            //             referenceCoordinates.push({
            //                 mainCoordinate: endPointOffset,
            //                 references: endRefs
            //             });
            //         }
            //         crossingsGeodata.referenceCoordinates = referenceCoordinates;

            //         // Update SteelWelding documents
            //         const updatedWelds = await db.collection('SteelWelding')
            //             .updateMany(
            //                 weldFindQuery,
            //                 {
            //                     $set: {
            //                         crossings: date,
            //                         crossingDetails: crossingType,
            //                         preHydroDate: preHydroTestDate,
            //                         preHydroReportNo: preHydroTestReportNo
            //                     }
            //                 },
            //                 { session }
            //             );

            //         if (updatedWelds.matchedCount === 0) {
            //             await session.abortTransaction();
            //             session.endSession();
            //             return callback({ status: 500, message: "Welding not found" });
            //         }

            //         const formsData = await db.collection('Activityforms')
            //             .findOne(
            //                 { _id: ObjectId.createFromHexString(commonFunc.forms.Crossings.formId) },
            //                 { projection: { displayField: 1 }, session }
            //             );

            //         let displayField = formsData.displayField.map(field => {
            //             let displayObj = {};
            //             displayObj[field.label] = data[field.id] || "";
            //             return displayObj;
            //         });
            //         data['displayName'] = displayField;
            //         data['projectName'] = data.projectName;
            //         data['projectId'] = ObjectId.createFromHexString(data['projectId']);
            //         data['formId'] = ObjectId.createFromHexString(data['formId']);

            //         const mergedData = await mergeDataWithDefaults(data, dbData.ActivityCrossings);
            //         const insertResult = await db.collection('ActivityCrossings')
            //             .insertOne(mergedData, { session });

            //         if (!insertResult.acknowledged) {
            //             await session.abortTransaction();
            //             session.endSession();
            //             return callback({ status: 500, message: "Failed to insert the document" });
            //         }

            //         await db.collection('ActivityCrossings')
            //             .updateOne(
            //                 { _id: insertResult.insertedId },
            //                 {
            //                     $set: {
            //                         recordId: insertResult.insertedId,
            //                         "geoData.properties.recordId": new ObjectId(insertResult.insertedId)
            //                     }
            //                 },
            //                 { session }
            //             );

            //         data.geoData.properties.recordId = insertResult.insertedId;
            //         await db.collection('assetnetworks')
            //             .findOneAndUpdate(
            //                 {
            //                     "properties.formId": data.geoData.properties.formId,
            //                     "properties.recordId": data.geoData.properties.recordId,
            //                     "properties.projectId": data.geoData.properties.projectId,
            //                     "properties.projectName": data.geoData.properties.projectName
            //                 },
            //                 { $set: data.geoData },
            //                 { upsert: true, session }
            //             );

            //         await session.commitTransaction();
            //         session.endSession();
            //         return callback({
            //             status: 200,
            //             recordId: insertResult.insertedId,
            //             message: "Activity Created Successfully"
            //         });
            //     }
            //     else {
            //         const updatedWelds = await db.collection('SteelWelding')
            //             .updateMany(
            //                 weldFindQuery,
            //                 {
            //                     $set: {
            //                         crossings: date,
            //                         crossingDetails: crossingType,
            //                         preHydroDate: preHydroTestDate,
            //                         preHydroReportNo: preHydroTestReportNo
            //                     }
            //                 },
            //                 { session }
            //             );

            //         if (updatedWelds.matchedCount === 0) {
            //             await session.abortTransaction();
            //             session.endSession();
            //             return callback(commonFunc.errorCallback);
            //         }

            //         const formsData = await db.collection('Activityforms')
            //             .findOne(
            //                 { _id: ObjectId.createFromHexString(commonFunc.forms.Crossings.formId) },
            //                 { projection: { displayField: 1 }, session }
            //             );

            //         let displayField = formsData.displayField.map(field => {
            //             let displayObj = {};
            //             displayObj[field.label] = data[field.id] || "";
            //             return displayObj;
            //         });

            //         data['displayName'] = displayField;
            //         data['projectName'] = data.projectName;
            //         data['projectId'] = ObjectId.createFromHexString(data['projectId']);
            //         data['formId'] = ObjectId.createFromHexString(data['formId']);

            //         const mergedData = await mergeDataWithDefaults(data, dbData.ActivityCrossings);
            //         const insertResult = await db.collection('ActivityCrossings')
            //             .insertOne(mergedData, { session });

            //         if (!insertResult.acknowledged) {
            //             await session.abortTransaction();
            //             session.endSession();
            //             return callback({ status: 500, message: "Failed to insert the document" });
            //         }

            //         await db.collection('ActivityCrossings')
            //             .updateOne(
            //                 { _id: insertResult.insertedId },
            //                 {
            //                     $set: {
            //                         recordId: insertResult.insertedId.toString(),
            //                         "geoData.properties.recordId": insertResult.insertedId.toString()
            //                     }
            //                 },
            //                 { session }
            //             );

            //         await session.commitTransaction();
            //         session.endSession();
            //         return callback({
            //             status: 200,
            //             recordId: insertResult.insertedId,
            //             message: "Activity Created Successfully"
            //         });
            //     }
            // }

            case commonFunc.forms.Crossings.formId: {
                const today = new Date();
                const date = `${today.getDate()}-${today.getMonth() + 1}-${today.getFullYear()}`;
                if (data["Id_8615397004"] && data["Id_8615397004"] == "") {
                    await session.abortTransaction();
                    hasTransactionEnded = true;
                    session.endSession();
                    return callback({
                        status: 400,
                        message: `Crossing Length (In M) is required`
                    });
                }

                // Parse weldJointNumber if needed
                let array = await getParsedJSON(data[commonFunc.crossingTestWidgetIds.weldJointNumber]);
                data[commonFunc.crossingTestWidgetIds.weldJointNumber] = array;

                if (data['weldRecordId']) {
                    const result = await findMatchingPropertyAndCheckDB(data, data['weldRecordId']);
                    if (result) {
                        data['isIgnored'] = true;
                    }
                }

                // Build weld query
                const weldFindQuery = {
                    projectId: ObjectId.createFromHexString(data.projectId),
                    [commonFunc.weldWidgetIds.weldJointNumber]: { $in: array }
                };

                const crossingType = data[commonFunc.crossingTestWidgetIds.TypeofCrossing];
                let preHydroTestDate = data[commonFunc.crossingTestWidgetIds.preHydroDate];
                const hydrodate = new Date(preHydroTestDate);
                preHydroTestDate = `${hydrodate.getDate()}-${hydrodate.getMonth() + 1}-${hydrodate.getFullYear()}`;
                const preHydroTestReportNo = data[commonFunc.crossingTestWidgetIds.preHydroReportNo];

                // Get main coordinates (for non-offset)
                let startPoint = data[commonFunc.crossingTestWidgetIds.startPoint];
                let endPoint = data[commonFunc.crossingTestWidgetIds.endPoint];
                // And for offset variant
                let startPointOffset = data[commonFunc.crossingTestWidgetIds.startPointOffset];
                let endPointOffset = data[commonFunc.crossingTestWidgetIds.endPointOffset];

                // ----------------------------------------------------------------
                // Helper: Haversine distance calculator (returns distance in KM)
                // ----------------------------------------------------------------
                const haversineDistance = (coord1, coord2) => {
                    const toRad = (value) => (value * Math.PI) / 180;
                    const R = 6371; // Earth's radius in KM
                    const lat1 = toRad(coord1[1]);
                    const lon1 = toRad(coord1[0]);
                    const lat2 = toRad(coord2[1]);
                    const lon2 = toRad(coord2[0]);
                    const dLat = lat2 - lat1;
                    const dLon = lon2 - lon1;
                    const a =
                        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                        Math.cos(lat1) * Math.cos(lat2) *
                        Math.sin(dLon / 2) * Math.sin(dLon / 2);
                    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
                    return R * c;
                };

                // --- Non-Offset Case ---
                if (startPoint && endPoint) {
                    startPoint = startPoint.split(",").map(Number);
                    endPoint = endPoint.split(",").map(Number);

                    // Build coordinates and referenceCoordinates arrays
                    let coordinates = [];
                    let referenceCoordinates = [];

                    // ----- Start Point -----
                    coordinates.push(startPoint);
                    if (
                        data[commonFunc.crossingTestWidgetIds.R1StartPoint] &&
                        data[commonFunc.crossingTestWidgetIds.R1ReferenceStartPoint] &&
                        data[commonFunc.crossingTestWidgetIds.R2StartPoint] &&
                        data[commonFunc.crossingTestWidgetIds.R2ReferenceStartPoint] &&
                        data[commonFunc.crossingTestWidgetIds.R3StartPoint] &&
                        data[commonFunc.crossingTestWidgetIds.R3ReferenceStartPoint]
                    ) {
                        const startRefs = [
                            {
                                coordinate: data[commonFunc.crossingTestWidgetIds.R1StartPoint].split(",").map(Number),
                                distance: haversineDistance(startPoint, data[commonFunc.crossingTestWidgetIds.R1StartPoint].split(",").map(Number)),
                                source: data[commonFunc.crossingTestWidgetIds.R1ReferenceStartPoint]
                            },
                            {
                                coordinate: data[commonFunc.crossingTestWidgetIds.R2StartPoint].split(",").map(Number),
                                distance: haversineDistance(startPoint, data[commonFunc.crossingTestWidgetIds.R2StartPoint].split(",").map(Number)),
                                source: data[commonFunc.crossingTestWidgetIds.R2ReferenceStartPoint]
                            },
                            {
                                coordinate: data[commonFunc.crossingTestWidgetIds.R3StartPoint].split(",").map(Number),
                                distance: haversineDistance(startPoint, data[commonFunc.crossingTestWidgetIds.R3StartPoint].split(",").map(Number)),
                                source: data[commonFunc.crossingTestWidgetIds.R3ReferenceStartPoint]
                            }
                        ];
                        referenceCoordinates.push({
                            mainCoordinate: startPoint,
                            references: startRefs
                        });
                    }

                    // ----- Intermediate Coordinates -----
                    // (a) Array-of-objects case
                    if (data["Intermediate Coordinates"] && Array.isArray(data["Intermediate Coordinates"])) {
                        data["Intermediate Coordinates"].forEach((coordObj) => {
                            if (coordObj["Intermediate Coordinate"]) {
                                const interCoord = coordObj["Intermediate Coordinate"].split(",").map(Number);
                                if (!isNaN(interCoord[0]) && !isNaN(interCoord[1])) {
                                    coordinates.push(interCoord);
                                    if (
                                        coordObj["R1-Intermediate"] &&
                                        coordObj["R2-Intermediate"] &&
                                        coordObj["R3-Intermediate"] &&
                                        coordObj["R1-Reference - Intermediate"] &&
                                        coordObj["R2-Reference - Intermediate"] &&
                                        coordObj["R3-Reference - Intermediate"]
                                    ) {
                                        const interRefs = [
                                            {
                                                coordinate: coordObj["R1-Intermediate"].split(",").map(Number),
                                                distance: haversineDistance(interCoord, coordObj["R1-Intermediate"].split(",").map(Number)),
                                                source: coordObj["R1-Reference - Intermediate"]
                                            },
                                            {
                                                coordinate: coordObj["R2-Intermediate"].split(",").map(Number),
                                                distance: haversineDistance(interCoord, coordObj["R2-Intermediate"].split(",").map(Number)),
                                                source: coordObj["R2-Reference - Intermediate"]
                                            },
                                            {
                                                coordinate: coordObj["R3-Intermediate"].split(",").map(Number),
                                                distance: haversineDistance(interCoord, coordObj["R3-Intermediate"].split(",").map(Number)),
                                                source: coordObj["R3-Reference - Intermediate"]
                                            }
                                        ];
                                        referenceCoordinates.push({
                                            mainCoordinate: interCoord,
                                            references: interRefs
                                        });
                                    }
                                }
                            }
                        });
                    }
                    // (b) Semicolon-separated string case
                    else if (data["Intermediate Coordinate"]) {
                        const interCoordStrings = data["Intermediate Coordinate"].split(";");
                        const ref1Strings = data["R1-Intermediate"] ? data["R1-Intermediate"].split(";") : [];
                        const ref2Strings = data["R2-Intermediate"] ? data["R2-Intermediate"].split(";") : [];
                        const ref3Strings = data["R3-Intermediate"] ? data["R3-Intermediate"].split(";") : [];
                        const source1Strings = data["R1-Reference - Intermediate"] ? data["R1-Reference - Intermediate"].split(";") : [];
                        const source2Strings = data["R2-Reference - Intermediate"] ? data["R2-Reference - Intermediate"].split(";") : [];
                        const source3Strings = data["R3-Reference - Intermediate"] ? data["R3-Reference - Intermediate"].split(";") : [];
                        interCoordStrings.forEach((coordStr, index) => {
                            const interCoord = coordStr.split(",").map(Number);
                            if (
                                interCoord.length === 2 &&
                                !isNaN(interCoord[0]) &&
                                !isNaN(interCoord[1])
                            ) {
                                coordinates.push(interCoord);
                                let interRefs = [];
                                const ref1 = ref1Strings[index] ? ref1Strings[index].split(",").map(Number) : null;
                                const ref2 = ref2Strings[index] ? ref2Strings[index].split(",").map(Number) : null;
                                const ref3 = ref3Strings[index] ? ref3Strings[index].split(",").map(Number) : null;
                                const source1 = source1Strings[index] || null;
                                const source2 = source2Strings[index] || null;
                                const source3 = source3Strings[index] || null;
                                if (ref1) {
                                    interRefs.push({
                                        coordinate: ref1,
                                        distance: haversineDistance(interCoord, ref1),
                                        source: source1
                                    });
                                }
                                if (ref2) {
                                    interRefs.push({
                                        coordinate: ref2,
                                        distance: haversineDistance(interCoord, ref2),
                                        source: source2
                                    });
                                }
                                if (ref3) {
                                    interRefs.push({
                                        coordinate: ref3,
                                        distance: haversineDistance(interCoord, ref3),
                                        source: source3
                                    });
                                }
                                referenceCoordinates.push({
                                    mainCoordinate: interCoord,
                                    references: interRefs
                                });
                            }
                        });
                    }

                    // ----- End Point -----
                    coordinates.push(endPoint);
                    if (
                        data[commonFunc.crossingTestWidgetIds.R1EndPoint] &&
                        data[commonFunc.crossingTestWidgetIds.R1ReferenceEndPoint] &&
                        data[commonFunc.crossingTestWidgetIds.R2EndPoint] &&
                        data[commonFunc.crossingTestWidgetIds.R2ReferenceEndPoint] &&
                        data[commonFunc.crossingTestWidgetIds.R3EndPoint] &&
                        data[commonFunc.crossingTestWidgetIds.R3ReferenceEndPoint]
                    ) {
                        const endRefs = [
                            {
                                coordinate: data[commonFunc.crossingTestWidgetIds.R1EndPoint].split(",").map(Number),
                                distance: haversineDistance(endPoint, data[commonFunc.crossingTestWidgetIds.R1EndPoint].split(",").map(Number)),
                                source: data[commonFunc.crossingTestWidgetIds.R1ReferenceEndPoint]
                            },
                            {
                                coordinate: data[commonFunc.crossingTestWidgetIds.R2EndPoint].split(",").map(Number),
                                distance: haversineDistance(endPoint, data[commonFunc.crossingTestWidgetIds.R2EndPoint].split(",").map(Number)),
                                source: data[commonFunc.crossingTestWidgetIds.R2ReferenceEndPoint]
                            },
                            {
                                coordinate: data[commonFunc.crossingTestWidgetIds.R3EndPoint].split(",").map(Number),
                                distance: haversineDistance(endPoint, data[commonFunc.crossingTestWidgetIds.R3EndPoint].split(",").map(Number)),
                                source: data[commonFunc.crossingTestWidgetIds.R3ReferenceEndPoint]
                            }
                        ];
                        referenceCoordinates.push({
                            mainCoordinate: endPoint,
                            references: endRefs
                        });
                    }

                    // Build the initial geoData payload for non-offset
                    let crossingsGeodata = { ...commonFunc.crossingsGeoData };
                    crossingsGeodata.geometry.coordinates = coordinates;
                    crossingsGeodata.referenceCoordinates = referenceCoordinates;
                    crossingsGeodata.properties.formId = ObjectId.createFromHexString(data.formId);
                    crossingsGeodata.properties.projectId = ObjectId.createFromHexString(data.projectId);
                    crossingsGeodata.properties.projectName = data.projectName;
                    crossingsGeodata.properties.fromName = "Crossings";
                    crossingsGeodata.date = today;
                    data["geoData"] = crossingsGeodata;

                    // Update SteelWelding documents
                    const updatedWelds = await db.collection('SteelWelding')
                        .updateMany(
                            weldFindQuery,
                            {
                                $set: {
                                    crossings: date,
                                    crossingDetails: crossingType,
                                    preHydroDate: preHydroTestDate,
                                    preHydroReportNo: preHydroTestReportNo,
                                    showTagMarker: false
                                }
                            },
                            { session }
                        );
                    if (updatedWelds.matchedCount === 0) {
                        await session.abortTransaction();
                        session.endSession();
                        return callback({ status: 500, message: "Welding not found" });
                    }

                    // Prepare document for insertion into ActivityCrossings
                    const formsData = await db.collection('Activityforms')
                        .findOne(
                            { _id: ObjectId.createFromHexString(commonFunc.forms.Crossings.formId) },
                            { projection: { displayField: 1 }, session }
                        );
                    let displayField = formsData.displayField.map(field => {
                        let displayObj = {};
                        displayObj[field.label] = data[field.id] || "";
                        return displayObj;
                    });
                    data['displayName'] = displayField;
                    data['projectName'] = data.projectName;
                    data['projectId'] = ObjectId.createFromHexString(data['projectId']);
                    data['formId'] = ObjectId.createFromHexString(data['formId']);

                    const mergedData = await mergeDataWithDefaults(data, dbData.ActivityCrossings);
                    const insertResult = await db.collection('ActivityCrossings')
                        .insertOne(mergedData, { session });
                    if (!insertResult.acknowledged) {
                        await session.abortTransaction();
                        session.endSession();
                        return callback({ status: 500, message: "Failed to insert the document" });
                    }
                    await db.collection('ActivityCrossings')
                        .updateOne(
                            { _id: insertResult.insertedId },
                            {
                                $set: {
                                    recordId: insertResult.insertedId,
                                    "geoData.properties.recordId": new ObjectId(insertResult.insertedId)
                                }
                            },
                            { session }
                        );

                    // Now update assetnetworks using the insertedId in the geoData payload
                    data.geoData.properties.recordId = insertResult.insertedId;
                    await db.collection('assetnetworks')
                        .findOneAndUpdate(
                            {
                                "properties.formId": data.geoData.properties.formId,
                                "properties.recordId": data.geoData.properties.recordId,
                                "properties.projectId": data.geoData.properties.projectId,
                                "properties.projectName": data.geoData.properties.projectName
                            },
                            { $set: data.geoData },
                            { upsert: true, session }
                        );

                    await session.commitTransaction();
                    session.endSession();
                    return callback({
                        status: 200,
                        recordId: insertResult.insertedId,
                        message: "Activity Created Successfully"
                    });
                }
                // --- Offset Branch ---
                else if (startPointOffset && endPointOffset) {
                    startPointOffset = startPointOffset.split(",").map(Number);
                    endPointOffset = endPointOffset.split(",").map(Number);

                    let coordinates = [];
                    let referenceCoordinates = [];

                    // ----- Start Point (Offset) -----
                    coordinates.push(startPointOffset);
                    if (
                        data[commonFunc.crossingTestWidgetIds.R1StartPoint] &&
                        data[commonFunc.crossingTestWidgetIds.R1ReferenceStartPoint] &&
                        data[commonFunc.crossingTestWidgetIds.R2StartPoint] &&
                        data[commonFunc.crossingTestWidgetIds.R2ReferenceEndPoint] &&
                        data[commonFunc.crossingTestWidgetIds.R3StartPoint] &&
                        data[commonFunc.crossingTestWidgetIds.R3ReferenceEndPoint]
                    ) {
                        const startRefs = [
                            {
                                coordinate: data[commonFunc.crossingTestWidgetIds.R1StartPoint].split(",").map(Number),
                                distance: haversineDistance(startPointOffset, data[commonFunc.crossingTestWidgetIds.R1StartPoint].split(",").map(Number)),
                                source: data[commonFunc.crossingTestWidgetIds.R1ReferenceStartPoint]
                            },
                            {
                                coordinate: data[commonFunc.crossingTestWidgetIds.R2StartPoint].split(",").map(Number),
                                distance: haversineDistance(startPointOffset, data[commonFunc.crossingTestWidgetIds.R2StartPoint].split(",").map(Number)),
                                source: data[commonFunc.crossingTestWidgetIds.R2ReferenceEndPoint]
                            },
                            {
                                coordinate: data[commonFunc.crossingTestWidgetIds.R3StartPoint].split(",").map(Number),
                                distance: haversineDistance(startPointOffset, data[commonFunc.crossingTestWidgetIds.R3StartPoint].split(",").map(Number)),
                                source: data[commonFunc.crossingTestWidgetIds.R3ReferenceEndPoint]
                            }
                        ];
                        referenceCoordinates.push({
                            mainCoordinate: startPointOffset,
                            references: startRefs
                        });
                    }

                    // ----- Intermediate Coordinates (Offset) -----
                    if (data["Intermediate Coordinates"] && Array.isArray(data["Intermediate Coordinates"])) {
                        data["Intermediate Coordinates"].forEach((coordObj) => {
                            if (coordObj["Intermediate Coordinate"]) {
                                const interCoord = coordObj["Intermediate Coordinate"].split(",").map(Number);
                                if (!isNaN(interCoord[0]) && !isNaN(interCoord[1])) {
                                    coordinates.push(interCoord);
                                    if (
                                        coordObj["R1-Intermediate"] &&
                                        coordObj["R2-Intermediate"] &&
                                        coordObj["R3-Intermediate"] &&
                                        coordObj["R1-Reference - Intermediate"] &&
                                        coordObj["R2-Reference - Intermediate"] &&
                                        coordObj["R3-Reference - Intermediate"]
                                    ) {
                                        const interRefs = [
                                            {
                                                coordinate: coordObj["R1-Intermediate"].split(",").map(Number),
                                                distance: haversineDistance(interCoord, coordObj["R1-Intermediate"].split(",").map(Number)),
                                                source: coordObj["R1-Reference - Intermediate"]
                                            },
                                            {
                                                coordinate: coordObj["R2-Intermediate"].split(",").map(Number),
                                                distance: haversineDistance(interCoord, coordObj["R2-Intermediate"].split(",").map(Number)),
                                                source: coordObj["R2-Reference - Intermediate"]
                                            },
                                            {
                                                coordinate: coordObj["R3-Intermediate"].split(",").map(Number),
                                                distance: haversineDistance(interCoord, coordObj["R3-Intermediate"].split(",").map(Number)),
                                                source: coordObj["R3-Reference - Intermediate"]
                                            }
                                        ];
                                        referenceCoordinates.push({
                                            mainCoordinate: interCoord,
                                            references: interRefs
                                        });
                                    }
                                }
                            }
                        });
                    } else if (data["Intermediate Coordinate"]) {
                        const interCoordStrings = data["Intermediate Coordinate"].split(";");
                        const ref1Strings = data["R1-Intermediate"] ? data["R1-Intermediate"].split(";") : [];
                        const ref2Strings = data["R2-Intermediate"] ? data["R2-Intermediate"].split(";") : [];
                        const ref3Strings = data["R3-Intermediate"] ? data["R3-Intermediate"].split(";") : [];
                        const source1Strings = data["R1-Reference - Intermediate"] ? data["R1-Reference - Intermediate"].split(";") : [];
                        const source2Strings = data["R2-Reference - Intermediate"] ? data["R2-Reference - Intermediate"].split(";") : [];
                        const source3Strings = data["R3-Reference - Intermediate"] ? data["R3-Reference - Intermediate"].split(";") : [];
                        interCoordStrings.forEach((coordStr, index) => {
                            const interCoord = coordStr.split(",").map(Number);
                            if (
                                interCoord.length === 2 &&
                                !isNaN(interCoord[0]) &&
                                !isNaN(interCoord[1])
                            ) {
                                coordinates.push(interCoord);
                                let interRefs = [];
                                const ref1 = ref1Strings[index] ? ref1Strings[index].split(",").map(Number) : null;
                                const ref2 = ref2Strings[index] ? ref2Strings[index].split(",").map(Number) : null;
                                const ref3 = ref3Strings[index] ? ref3Strings[index].split(",").map(Number) : null;
                                const source1 = source1Strings[index] || null;
                                const source2 = source2Strings[index] || null;
                                const source3 = source3Strings[index] || null;
                                if (ref1) {
                                    interRefs.push({
                                        coordinate: ref1,
                                        distance: haversineDistance(interCoord, ref1),
                                        source: source1
                                    });
                                }
                                if (ref2) {
                                    interRefs.push({
                                        coordinate: ref2,
                                        distance: haversineDistance(interCoord, ref2),
                                        source: source2
                                    });
                                }
                                if (ref3) {
                                    interRefs.push({
                                        coordinate: ref3,
                                        distance: haversineDistance(interCoord, ref3),
                                        source: source3
                                    });
                                }
                                referenceCoordinates.push({
                                    mainCoordinate: interCoord,
                                    references: interRefs
                                });
                            }
                        });
                    }

                    // ----- End Point (Offset) -----
                    coordinates.push(endPointOffset);
                    if (
                        data[commonFunc.crossingTestWidgetIds.R1EndPoint] &&
                        data[commonFunc.crossingTestWidgetIds.R1ReferenceEndPoint] &&
                        data[commonFunc.crossingTestWidgetIds.R2EndPoint] &&
                        data[commonFunc.crossingTestWidgetIds.R2ReferenceStartPoint] &&
                        data[commonFunc.crossingTestWidgetIds.R3EndPoint] &&
                        data[commonFunc.crossingTestWidgetIds.R3ReferenceStartPoint]
                    ) {
                        const endRefs = [
                            {
                                coordinate: data[commonFunc.crossingTestWidgetIds.R1EndPoint].split(",").map(Number),
                                distance: haversineDistance(endPointOffset, data[commonFunc.crossingTestWidgetIds.R1EndPoint].split(",").map(Number)),
                                source: data[commonFunc.crossingTestWidgetIds.R1ReferenceEndPoint]
                            },
                            {
                                coordinate: data[commonFunc.crossingTestWidgetIds.R2EndPoint].split(",").map(Number),
                                distance: haversineDistance(endPointOffset, data[commonFunc.crossingTestWidgetIds.R2EndPoint].split(",").map(Number)),
                                source: data[commonFunc.crossingTestWidgetIds.R2ReferenceStartPoint]
                            },
                            {
                                coordinate: data[commonFunc.crossingTestWidgetIds.R3EndPoint].split(",").map(Number),
                                distance: haversineDistance(endPointOffset, data[commonFunc.crossingTestWidgetIds.R3EndPoint].split(",").map(Number)),
                                source: data[commonFunc.crossingTestWidgetIds.R3ReferenceStartPoint]
                            }
                        ];
                        referenceCoordinates.push({
                            mainCoordinate: endPointOffset,
                            references: endRefs
                        });
                    }

                    let crossingsGeodata = { ...commonFunc.crossingsGeoData };
                    crossingsGeodata.geometry.coordinates = coordinates;
                    crossingsGeodata.referenceCoordinates = referenceCoordinates;
                    crossingsGeodata.properties.formId = ObjectId.createFromHexString(data.formId);
                    crossingsGeodata.properties.projectId = ObjectId.createFromHexString(data.projectId);
                    crossingsGeodata.properties.projectName = data.projectName;
                    crossingsGeodata.properties.geoTagType = "Offset";
                    crossingsGeodata.properties.fromName = "Crossings";
                    crossingsGeodata.date = today;
                    data["geoData"] = crossingsGeodata;

                    const updatedWelds = await db.collection('SteelWelding')
                        .updateMany(
                            weldFindQuery,
                            {
                                $set: {
                                    crossings: date,
                                    crossingDetails: crossingType,
                                    preHydroDate: preHydroTestDate,
                                    preHydroReportNo: preHydroTestReportNo
                                }
                            },
                            { session }
                        );
                    if (updatedWelds.matchedCount === 0) {
                        await session.abortTransaction();
                        session.endSession();
                        return callback({ status: 500, message: "Welding not found" });
                    }

                    const formsData = await db.collection('Activityforms')
                        .findOne(
                            { _id: ObjectId.createFromHexString(commonFunc.forms.Crossings.formId) },
                            { projection: { displayField: 1 }, session }
                        );
                    let displayField = formsData.displayField.map(field => {
                        let displayObj = {};
                        displayObj[field.label] = data[field.id] || "";
                        return displayObj;
                    });
                    data['displayName'] = displayField;
                    data['projectName'] = data.projectName;
                    data['projectId'] = ObjectId.createFromHexString(data['projectId']);
                    data['formId'] = ObjectId.createFromHexString(data['formId']);

                    const mergedData = await mergeDataWithDefaults(data, dbData.ActivityCrossings);
                    const insertResult = await db.collection('ActivityCrossings')
                        .insertOne(mergedData, { session });
                    if (!insertResult.acknowledged) {
                        await session.abortTransaction();
                        session.endSession();
                        return callback({ status: 500, message: "Failed to insert the document" });
                    }
                    await db.collection('ActivityCrossings')
                        .updateOne(
                            { _id: insertResult.insertedId },
                            {
                                $set: {
                                    recordId: insertResult.insertedId,
                                    "geoData.properties.recordId": new ObjectId(insertResult.insertedId)
                                }
                            },
                            { session }
                        );

                    data.geoData.properties.recordId = insertResult.insertedId;
                    await db.collection('assetnetworks')
                        .findOneAndUpdate(
                            {
                                "properties.formId": data.geoData.properties.formId,
                                "properties.recordId": data.geoData.properties.recordId,
                                "properties.projectId": data.geoData.properties.projectId,
                                "properties.projectName": data.geoData.properties.projectName
                            },
                            { $set: data.geoData },
                            { upsert: true, session }
                        );

                    await session.commitTransaction();
                    session.endSession();
                    return callback({
                        status: 200,
                        recordId: insertResult.insertedId,
                        message: "Activity Created Successfully"
                    });
                } else {
                    const updatedWelds = await db.collection('SteelWelding')
                        .updateMany(
                            weldFindQuery,
                            {
                                $set: {
                                    crossings: date,
                                    crossingDetails: crossingType,
                                    preHydroDate: preHydroTestDate,
                                    preHydroReportNo: preHydroTestReportNo
                                }
                            },
                            { session }
                        );
                    if (updatedWelds.matchedCount === 0) {
                        await session.abortTransaction();
                        session.endSession();
                        return callback(commonFunc.errorCallback);
                    }
                    const formsData = await db.collection('Activityforms')
                        .findOne(
                            { _id: ObjectId.createFromHexString(commonFunc.forms.Crossings.formId) },
                            { projection: { displayField: 1 }, session }
                        );
                    let displayField = formsData.displayField.map(field => {
                        let displayObj = {};
                        displayObj[field.label] = data[field.id] || "";
                        return displayObj;
                    });
                    data['displayName'] = displayField;
                    data['projectName'] = data.projectName;
                    data['projectId'] = ObjectId.createFromHexString(data['projectId']);
                    data['formId'] = ObjectId.createFromHexString(data['formId']);

                    const mergedData = await mergeDataWithDefaults(data, dbData.ActivityCrossings);
                    const insertResult = await db.collection('ActivityCrossings')
                        .insertOne(mergedData, { session });
                    if (!insertResult.acknowledged) {
                        await session.abortTransaction();
                        session.endSession();
                        return callback({ status: 500, message: "Failed to insert the document" });
                    }
                    await db.collection('ActivityCrossings')
                        .updateOne(
                            { _id: insertResult.insertedId },
                            {
                                $set: {
                                    recordId: insertResult.insertedId.toString(),
                                    "geoData.properties.recordId": insertResult.insertedId.toString()
                                }
                            },
                            { session }
                        );

                    await session.commitTransaction();
                    session.endSession();
                    return callback({
                        status: 200,
                        recordId: insertResult.insertedId,
                        message: "Activity Created Successfully"
                    });
                }
                break;
            }




            // ========== WelderPerformanceQualification ==========
            case commonFunc.forms.WelderPerformanceQualification.formId: {
                const welderId = data[commonFunc.WelderPerformanceQualificationWidgetIds.welderId];
                const welders = await db.collection('ActivityWelderPerformanceQualification')
                    .find({
                        $or: [
                            { welderId: welderId },
                            { QualifiedIn: data['QualifiedIn'] }
                        ],
                        "projectId": ObjectId.createFromHexString(data.projectId)
                    }, { session })
                    .toArray();

                if (welders.length > 0) {
                    let conflictFields = [];

                    for (const welder of welders) {
                        if (welder.welderId === welderId && !conflictFields.includes("welderId")) {
                            conflictFields.push("welderId");
                        }
                        if (welder.QualifiedIn === data['QualifiedIn'] && !conflictFields.includes("QualifiedIn")) {
                            conflictFields.push("QualifiedIn");
                        }
                    }

                    const message = `Record already exists for: ${conflictFields.join(" and ")}`;
                    // Found => abort
                    await session.abortTransaction();
                    hasTransactionEnded = true;
                    session.endSession();
                    return callback({ status: 400, message: message });
                }

                // Insert new
                const formsData = await db.collection('Activityforms')
                    .findOne(
                        { _id: ObjectId.createFromHexString(commonFunc.forms.WelderPerformanceQualification.formId) },
                        { projection: { displayField: 1 }, session }
                    );

                let displayField = formsData.displayField.map(field => {
                    let displayObj = {};
                    displayObj[field.label] = data[field.id] || "";
                    return displayObj;
                });

                data['displayName'] = displayField;
                data['createdBy'] = data['submittedBy'];
                data['projectName'] = data.projectName;
                data['projectId'] = ObjectId.createFromHexString(data['projectId']);
                data['formId'] = ObjectId.createFromHexString(data['formId']);

                const mergedData = await mergeDataWithDefaults(data, dbData.ActivityWelderPerformanceQualification);
                const insertResult = await db.collection('ActivityWelderPerformanceQualification')
                    .insertOne(mergedData, { session });

                if (!insertResult.acknowledged) {
                    // Insert fail => abort
                    await session.abortTransaction();
                    hasTransactionEnded = true;
                    session.endSession();
                    return callback({ status: 500, message: "Failed to insert the document" });
                }

                await db.collection('ActivityWelderPerformanceQualification')
                    .updateOne(
                        { _id: insertResult.insertedId },
                        { $set: { recordId: insertResult.insertedId.toString() } },
                        { session }
                    );

                // Commit => success
                await session.commitTransaction();
                hasTransactionEnded = true;
                session.endSession();
                return callback({
                    status: 200,
                    recordId: insertResult.insertedId,
                    message: "Activity Created Successfully"
                });
            }

            // =============================== BACKFILLING ===============================
            case commonFunc.forms.Backfilling.formId: {
                const today = new Date();
                const date = `${today.getDate()}-${today.getMonth() + 1}-${today.getFullYear()}`;
                let array = await getParsedJSON(data[commonFunc.backFillingWidgetIds.weldJointNumber]);
                const weldFindQuery = {
                    projectId: ObjectId.createFromHexString(data.projectId),
                    [commonFunc.weldWidgetIds.weldJointNumber]: { $in: array }
                };

                if (data["Id_1567869128"] && data["Id_1567869128"] == "") {
                    await session.abortTransaction();
                    hasTransactionEnded = true;
                    session.endSession();
                    return callback({
                        status: 400,
                        message: `Section Length (m) is required`
                    });
                }

                if (data['weldRecordId']) {
                    const result = await findMatchingPropertyAndCheckDB(data, data['weldRecordId']);
                    if (result) {
                        data['isIgnored'] = true;
                    }
                }
                const updatedWelds = await db.collection('SteelWelding')
                    .updateMany(weldFindQuery, { $set: { backfilling: date } }, { session });

                if (updatedWelds.matchedCount === 0) {
                    // Not found => abort
                    await session.abortTransaction();
                    hasTransactionEnded = true;
                    session.endSession();
                    return callback({ status: 500, message: "Welding not found" });
                }

                // Found => proceed
                const formsData = await db.collection('Activityforms')
                    .findOne(
                        { _id: ObjectId.createFromHexString(commonFunc.forms.Backfilling.formId) },
                        { projection: { displayField: 1 }, session }
                    );

                let displayField = formsData.displayField.map(field => {
                    let displayObj = {};
                    displayObj[field.label] = data[field.id] || "";
                    return displayObj;
                });

                data['displayName'] = displayField;
                data['projectName'] = data.projectName;
                data['projectId'] = ObjectId.createFromHexString(data['projectId']);
                data['formId'] = ObjectId.createFromHexString(data['formId']);
                data[commonFunc.backFillingWidgetIds.weldJointNumber] = (data[commonFunc.backFillingWidgetIds.weldJointNumber]);

                const mergedData = await mergeDataWithDefaults(data, dbData.ActivityBackfilling);
                const insertResult = await db.collection('ActivityBackfilling')
                    .insertOne(mergedData, { session });

                if (!insertResult.acknowledged) {
                    // Insert fail => abort
                    await session.abortTransaction();
                    hasTransactionEnded = true;
                    session.endSession();
                    return callback({
                        status: 500,
                        message: "Failed to insert the document"
                    });
                }

                await db.collection('ActivityBackfilling')
                    .updateOne(
                        { _id: insertResult.insertedId },
                        { $set: { recordId: insertResult.insertedId.toString() } },
                        { session }
                    );

                // Commit => success
                await session.commitTransaction();
                hasTransactionEnded = true;
                session.endSession();
                return callback({
                    status: 200,
                    recordId: insertResult.insertedId,
                    message: "Activity Created Successfully"
                });
            }

            // =============================== DEFAULT ===============================
            default: {
                // If none of the above matched
                const formsData = await db.collection('Activityforms')
                    .findOne(
                        { _id: ObjectId.createFromHexString(data.formId.toString()) },
                        { projection: { displayField: 1, name: 1, objectType: 1 }, session }
                    );

                const collectionName = 'Activity' + formsData.name.replace(/[^a-zA-Z0-9]/g, '');
                let displayField = formsData.displayField.map(field => {
                    let displayObj = {};
                    displayObj[field.label] = data[field.id] || "";
                    return displayObj;
                });

                data['displayName'] = displayField;
                data['projectName'] = data.projectName;
                data['projectId'] = ObjectId.createFromHexString(data['projectId']);
                data['formId'] = ObjectId.createFromHexString(data['formId']);

                var schema = dbData[collectionName];
                if (!schema) {
                    var FieldDetails = await db.collection("FieldDetails").find({ "formId": data.formId }, { projection: { id: 1, label: 1 } }).toArray();
                    // console.log(FieldDetails);
                    schema = FieldDetails.reduce((acc, item) => {
                        if (item.id) {
                            acc[item.id] = "";
                        }
                        return acc;
                    }, {});
                    schema['formName'] = formsData.name;
                    schema['projectName'] = ''
                    schema['projectId'] = ''
                    schema['departmentName'] = ''
                    schema['departmentId'] = '';
                    schema['formId'] = '';
                    schema['displayName'] = '';
                    schema['equipmentType'] = [formsData.objectType];
                    schema["lastUpdatedDate"] = new Date().toISOString(),
                        schema["submittedTime"] = new Date().toISOString(),
                        schema["isDeleted"] = false,
                        schema["QA/QC Status"] = "QC Pending",
                        schema["latestApprovalDate"] = null;

                }

                const mergedData = await mergeDataWithDefaults(data, schema);
                const insertResult = await db.collection(collectionName)
                    .insertOne(mergedData, { session });

                if (!insertResult.acknowledged) {
                    // Insert fail => abort
                    await session.abortTransaction();
                    hasTransactionEnded = true;
                    session.endSession();
                    return callback({
                        status: 500,
                        message: "Failed to insert the document"
                    });
                }

                await db.collection(collectionName)
                    .updateOne(
                        { _id: insertResult.insertedId },
                        { $set: { recordId: insertResult.insertedId.toString() } },
                        { session }
                    );

                // Commit => success
                await session.commitTransaction();
                hasTransactionEnded = true;
                session.endSession();
                return callback({
                    status: 200,
                    recordId: insertResult.insertedId,
                    message: "Activity Created Successfully"
                });
            }
        }

        // Given each case returns, we never actually reach here:
        // If we somehow did, we can safely commit if no errors occurred
        if (!hasTransactionEnded) {
            await session.commitTransaction();
            hasTransactionEnded = true;
            session.endSession();
            return callback({ status: 200, message: "Done" });
        }
    } catch (error) {
        console.error('Error during MongoDB operation:', error);
        // If an error is thrown outside the switch, abort if not ended
        if (!hasTransactionEnded) {
            await session.abortTransaction();
            hasTransactionEnded = true;
            session.endSession();
        }
        return callback({ status: 'error', message: error.message });
    }
}




function mergeDataWithDefaults(inserData, dbData) {
    const result = { ...dbData };

    for (const key in inserData) {
        if (result.hasOwnProperty(key)) {
            result[key] = inserData[key];
        }
    }

    return result;
}



async function ActivityFormCreation(req, formId, callback) {
    try {
        let updateForm = req.data;
        const skeleton = JSON.parse(updateForm.FormSkeleton);
        const widgetsToBeAdded = JSON.parse(updateForm.formSkeletonLevelChanges);
        updateForm.formSkeletonLevelChanges = widgetsToBeAdded;
        const isWholeSkeleton = updateForm.isWholeSkeleton
        const isCreateNewForm = updateForm.isCreateNewForm
        updateForm.formId = formId;
        const updateDataInForm = JSON.parse(updateForm.formUpdate);
        const versionManage = {
            ...updateDataInForm,
            formSkeletonLevelChanges: widgetsToBeAdded,
            FormSkeleton: skeleton
        }
        if (updateForm['lastModifiedBy']) {
            versionManage['lastModifiedBy'] = updateForm['lastModifiedBy'];
        }


        const newFormName = req.data.newFormName

        delete updateForm.skeleton;
        delete updateForm.message;
        delete updateForm.status;
        delete updateForm.formSkeletonLevelChanges;
        delete updateForm.FormSkeleton;
        delete updateForm.isWholeSkeleton
        delete updateForm.isCreateNewForm

        let form = await db.collection("Activityforms").updateOne(
            { _id: ObjectId.createFromHexString(updateForm.formId) },
            { $set: updateDataInForm }
        );

        if (!form.modifiedCount === 0) {
            return callback({ status: 204, message: "No data found" });
        }

        if (isWholeSkeleton) {
            await deleteFieldsByFormId(updateForm.formId, async function (res) {
                if (res.status === 200) {
                    await addFields(updateForm.formId, skeleton, function (addFieldsRes) {
                        if (addFieldsRes.status === 200) {
                            handleNextSteps();
                        } else {
                            return callback(addFieldsRes);  // Error in adding fields
                        }
                    });
                } else {
                    return callback(res);  // Error in deleting fields
                }
            });
        } else {
            handleNextSteps();
        }

        function handleNextSteps() {
            // Update fields if any widget update is required
            if (widgetsToBeAdded.update.length > 0) {
                updateFields(updateForm.formId, skeleton, function (updateFieldsRes) {
                    if (updateFieldsRes.status === 200) {
                        handleFormVersionOrCreation();
                    } else {
                        return callback(updateFieldsRes);  // Error in updating fields
                    }
                });
            } else {
                handleFormVersionOrCreation();
            }
        }

        function handleFormVersionOrCreation() {
            // If creating a new form
            if (isCreateNewForm) {
                console.log("createnewform");
                versionManage.createdTime = new Date();
                delete versionManage.lastUpdatedDate;
                versionManage.createdBy = req.data.createdBy;
                delete isWholeSkeleton;
                delete isCreateNewForm;
                updateForm.name = newFormName;
                req.data.name = newFormName;
                versionManage.name = newFormName;
                versionManage.isCopy = true
                createForm(updateForm, skeleton, formId, versionManage, function (res) {
                    if (res.status === 200) {
                        return callback({ status: 200, message: `${req.data.formType.charAt(0).toUpperCase()}${req.data.formType.slice(1)} Created successfully` });
                    } else {
                        return callback(res);  // Error in form creation
                    }
                });
            } else {
                versionManage.isUpdate = true
                // If just updating the form version
                incrementFormVersion(updateForm.formId, versionManage, function (res) {
                    if (res.status === 200) {
                        return callback({ status: 200, message: `${req.data.formType.charAt(0).toUpperCase()}${req.data.formType.slice(1)} updated successfully` });
                    } else {
                        return callback(res);  // Error in incrementing version
                    }
                });
            }
        }

    } catch (err) {
        console.log("ActivityFormCreation error: " + err);
        return callback({ status: 500, message: "Something went wrong" });
    }
}


async function deleteFieldsByFormId(formId, callback) {
    try {
        await db.collection("FieldDetails").deleteMany({ formId: ObjectId.createFromHexString(formId) });
        callback({ status: 200, message: "Fields deleted successfully" });
    } catch (err) {
        callback({ status: 500, message: "Error deleting fields" });
    }
}

async function addFields(formId, widgets, callback) {
    try {
        for (const widget of widgets) {
            widget.formId = ObjectId.createFromHexString(formId);
            delete widget._id;
            await db.collection("FieldDetails").insertOne(widget);
        }

        callback({ status: 200, message: "Fields added successfully" });
    } catch (err) {
        callback({ status: 500, message: "Error adding fields", error: err });
    }
}

async function updateFields(formId, widgets, callback) {
    try {
        for (const widget of widgets) {
            widget.formId = ObjectId.createFromHexString(formId);
            let id;
            if (widget._id && typeof widget._id === 'string') {
                id = ObjectId.createFromHexString(widget._id);
            } else if (widget._id && typeof widget._id === 'object') {
                id = widget._id;
            }

            if (id) {
                // console.log(`Updating record with _id: ${id}`);
                delete widget._id;
                await db.collection("FieldDetails").updateOne(
                    { _id: id, formId: ObjectId.createFromHexString(formId) },
                    { $set: widget }
                );
            } else {
                // console.log('Inserting new record');
                // widget._id = new ObjectId();  
                await db.collection("FieldDetails").insertOne(widget);
            }
        }


        callback({ status: 200, message: "Fields updated successfully" });
    } catch (err) {
        callback({ status: 500, message: "Error updating fields", error: err });
    }
}

async function incrementFormVersion(formId, formDetails, callback) {
    try {
        let form = await db.collection("Activityforms").findOne({ _id: ObjectId.createFromHexString(formId) });
        if (form) {
            form.version = parseInt(form.version) + 1;
            await db.collection("Activityforms").updateOne(
                { _id: ObjectId.createFromHexString(formId) },
                { $set: { version: form.version } }
            );
            await versionManagementFunc(formId, formDetails, callback);
        }
        callback({ status: 200, message: "Form version incremented successfully" });
    } catch (err) {
        callback({ status: 500, message: "Error incrementing form version" });
    }
}

async function versionManagementFunc(formId, data, callback) {
    try {
        let versionRecords = await db.collection("versionManagement").find({ formId: ObjectId.createFromHexString(formId) }).toArray();
        let version = versionRecords.length + 1;
        // data.formUpdate = JSON.parse(data.formUpdate);
        let newVersion = {
            formId: ObjectId.createFromHexString(formId),
            version: version,
            ...data,
        };
        await db.collection("versionManagement").insertOne(newVersion);
        await activityLogForForm(formId, `Form modified with version ${version}`, callback);
        callback({ status: 200, message: `Version ${version} added to version management` });
    } catch (err) {
        callback({ status: 500, message: "Error managing form version" });
    }
}

async function createForm(formdbValue, skeleton, formId, versionManage, callback) {
    try {
        const formSkeletonLevelChanges = formdbValue.formSkeletonLevelChanges;

        let existingForm = await db.collection("Activityforms").find({
            name: formdbValue.name,
            isVisible: true
        }).toArray();

        if (existingForm.length > 0) {
            return callback({ message: "Forms already exist", status: 208 });
        }

        const mergedResult = mergeDataWithSchemaCreateForm(formdbValue, dbData.ActivityForm);
        mergedResult.version = 1;
        const result = await db.collection("Activityforms").insertOne(mergedResult);
        console.log(result.insertedId.toString());
        await addFields(result.insertedId.toString(), skeleton, callback);

        // let versionRecord = {
        //     formId: ,
        //     version: 1,
        //     ...formdbValue,
        //     formSkeletonLevelChanges: formSkeletonLevelChanges
        // };
        versionManage.formId = result.insertedId;
        versionManage.version = 1;
        await db.collection("versionManagement").insertOne(versionManage);

        callback({ status: 200, message: `${formdbValue.formType} created successfully` });
    } catch (err) {
        callback({ status: 500, message: "Error creating form" });
    }
}


async function activityLogForForm(formId, message) {
    // Implement activity logging logic
}


async function ActivityFormCreate(data, callback) {
    try {
        // Extract form skeleton and other necessary properties
        const formdbValue = { ...data };
        const FormSkeleton = data.FormSkeleton = JSON.parse(data.FormSkeleton);
        const formSkeletonLevelChanges = JSON.parse(data.formSkeletonLevelChanges);
        delete formdbValue.skeleton;
        delete formdbValue.message;
        delete formdbValue.status;
        delete formdbValue.formSkeletonLevelChanges;
        delete formdbValue.FormSkeleton;
        delete formdbValue.isWholeSkeleton
        delete formdbValue.isCreateNewForm
        delete formdbValue.lastModifiedDate



        // Clean up unwanted properties
        delete formdbValue['basicLevelChanges'];
        delete formdbValue['formSkeletonLevelChanges'];
        delete formdbValue['derivedFieldVersion'];
        delete formdbValue['FormSkeleton'];
        formdbValue['createdTime'] = new Date();
        formdbValue['objectType'] = 'Steel';

        // Query to check if the form already exists
        const existingForms = await db.collection('Activityforms').find({
            name: formdbValue.name,
            isVisible: true
        })
            .collation({ locale: 'en', strength: 2 }).toArray();

        // Check if form already exists
        if (existingForms.length > 0) {
            return callback({
                "message": "Forms already exists",
                "status": 208
            });
        }

        // Clean up version key
        if (formdbValue.__v) {
            delete formdbValue.__v;
        }

        // Insert the new form
        const mergedResult = mergeDataWithSchema(formdbValue, dbData.ActivityForm);
        try {
            const counts = await db.collection("Activityforms").countDocuments();
            try {
                if (typeof mergedResult['name'] !== 'string') {
                    mergedResult['name'] = String(mergedResult['name']);
                }
            } catch (err) { }
            mergedResult['Position'] = counts + 1;
            mergedResult['webPosition'] = counts + 1;
        } catch (err) { }
        const insertResult = await db.collection('Activityforms').insertOne(mergedResult);
        const formid = insertResult.insertedId;

        let position = 1;

        // Insert all form widgets into the field details collection
        for (const widget of FormSkeleton) {
            const widgetClone = JSON.parse(JSON.stringify(widget));
            delete widgetClone["_id"];
            widgetClone["formId"] = formid;
            widgetClone["id"] = widget.id;
            widgetClone["position"] = position++;
            await db.collection('FieldDetails').insertOne(widgetClone);
        }

        // Version management insertion
        data.formId = formid;
        data.version = 1;
        data.formSkeletonLevelChanges = formSkeletonLevelChanges;
        data.isCreate = true;
        await db.collection('versionManagement').insertOne(data);

        // Log activity for form creation
        await activityLogForForm(formdbValue, data.formType + " Created");

        // Callback success
        await ActivityFormCollection();
        callback({
            "status": 200,
            "message": `Form created successfully`,
            "formId": formid.toString()
        });

    } catch (error) {
        console.error("Error during form creation: ", error);
        callback({ message: "Something went wrong", status: 500 });
    }
}



// Function to merge input data with schema
function mergeDataWithSchema(inputData, schema) {
    const mergedData = {};

    for (let key in schema) {
        // If the key exists in the input data, use it
        if (inputData?.hasOwnProperty(key)) {
            // Check if the value is an object and not null, to perform deep merging
            if (typeof schema[key] === 'object' && schema[key] !== null && !Array.isArray(schema[key])) {
                mergedData[key] = mergeDataWithSchema(inputData[key] || {}, schema[key]);
            } else {
                mergedData[key] = inputData[key];
            }
        } else {
            // If the key does not exist in input data, use the schema value
            mergedData[key] = schema[key];
        }
    }

    return mergedData;
}



function mergeDataWithSchemaCreateForm(inputData, schema) {
    const mergedData = {};

    // Ensure inputData is always an object
    if (typeof inputData !== "object" || inputData === null) {
        inputData = {}; // Default to an empty object to avoid errors
    }

    for (let key in schema) {
        let value = inputData[key];

        // If value is explicitly null, replace it with schema default
        if (value === null) {
            mergedData[key] = schema[key];
            continue;
        }

        // Try parsing JSON strings if applicable
        if (typeof value === "string") {
            try {
                value = JSON.parse(value);
            } catch (e) {
                // Keep the original value if parsing fails
            }
        }

        // Deep merge objects (avoid merging arrays incorrectly)
        if (
            typeof schema[key] === "object" &&
            schema[key] !== null &&
            !Array.isArray(schema[key]) &&
            typeof value === "object" &&
            value !== null &&
            !Array.isArray(value)
        ) {
            mergedData[key] = mergeDataWithSchemaCreateForm(value, schema[key]);
        } else if (Array.isArray(value) && value.length === 0) {
            // Avoid replacing existing schema arrays with empty arrays
            mergedData[key] = schema[key];
        } else {
            mergedData[key] = value !== undefined ? value : schema[key];
        }
    }

    return mergedData;
}





async function ActivityFormCollection() {
    try {
        const sourceCollection = db.collection('Activityforms');
        const targetCollection = db.collection('FormCollection');
        const records = await sourceCollection.find({}).toArray();

        for (const record of records) {
            const formId = record._id;
            const objectType = record.objectType || '';
            const type = record.type || '';
            const collectionName = (objectType + record.name.replace(/[^a-zA-Z0-9]/g, ''));

            const existingRecord = await targetCollection.findOne({ formId });

            if (!existingRecord) {
                const newRecord = {
                    formId: formId,
                    objectType: objectType,
                    type: type,
                    collectionName: collectionName
                };
                await targetCollection.insertOne(newRecord);
                console.log(`Inserted new record with formId: ${formId}`);
            } else {
                console.log(`Record with formId: ${formId} already exists, skipping.`);
            }
        }
        console.log('Processing complete.');
    } catch (error) {
        console.error('Error in FormCollection:', error);
    }
}

module.exports = {
    ActivtyCreation: ActivtyCreation,
    ActivityFormCreation: ActivityFormCreation,
    ActivityFormCreate: ActivityFormCreate,
    uploadImageToAzure: uploadImageToAzure
}