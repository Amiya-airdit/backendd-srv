var commonFunc = require("../ExcelDownload/commonFunction/commonFunction")
const { MongoClient } = require("mongodb");
const { ObjectId } = require('bson');
const indianTime = require("../IndianTime/IndianTime.js");
// const uri = "mongodb://Amiya:Amiya1999@74.225.222.62:27017/";
const uri = "mongodb+srv://azure:omJdbFpGU5RJBqQm@cluster1.qbami.mongodb.net/?retryWrites=true&w=majority&appName=Cluster1";
const Assets = require("./AssetRecords")
const fetchAssets = require("../PdfDownload/CommonFunction/commonPdfFunction");
const db = client.db("AGPTRIAL");
client = new MongoClient(uri, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});
const moment = require("moment");
const connectionString = "DefaultEndpointsProtocol=https;AccountName=agpcgpdevqa;AccountKey=QJlMO+so0Wm4Dbgt8L4UWFEfMNS4ZBA/zaAQ76S9IT+08VTppAaBYgiQfvBNNxffyy245TgA4+p7+AStyxcpeQ==;EndpointSuffix=core.windows.net";
const containerName = "qam-files";
const { BlobServiceClient, BlockBlobClient } = require("@azure/storage-blob");
const { call } = require("../one");
const { log } = require("async");
const notifications = require("../Notifications/Notifications");
const mail = require("../Email/Email");

// async function uploadImageToAzure(username, imageurl, imagefilename) {
//   const blobServiceClient =
//     BlobServiceClient.fromConnectionString(connectionString);
//   const containerClient = blobServiceClient.getContainerClient(containerName);
//   const uniqueFilePath = `${username}_${imagefilename}`;
//   const blockBlobClient = containerClient.getBlockBlobClient(uniqueFilePath);

//   const buffer = Buffer.from(imageurl, "base64");
//   await blockBlobClient.upload(buffer, buffer.length);
//   console.log(`Image uploaded to Azure Blob Storage: ${blockBlobClient.url}`);
//   return blockBlobClient.url;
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

function getCollectionName(formId) {
  return new Promise((resolve, reject) => {
    fetchAssets.fetchAssetCollection(formId, (result) => {
      if (result) resolve(result);
      else reject(new Error("No collection name returned"));
    });
  });
}// this amiya has done for transactions

function validateAndConvertProjectId(projectId) {
  try {
    if (typeof projectId === "object" && projectId.constructor.name === "ObjectId") {
      return projectId;
    }

    if (typeof ObjectId === "function") {
      return ObjectId.createFromHexString(projectId);
    }
  } catch (error) {
    return ObjectId.createFromHexString(projectId);
  }

  return projectId;
}

async function ConsumedQuantity(storesTable, data, property, collectionName, formId, callback) {
  try {
    let storeTableRecord;
    try {
      storeTableRecord = await db.collection(storesTable).findOne(property);
      if (!storeTableRecord) {
        return callback({ message: `No record found in ${storesTable} with the specified property: ${JSON.stringify(property)}`, Status: 400 });
      }
    } catch (error) {
      return callback({ message: `Error finding record in ${storesTable}: ${error.message}`, Status: 400 });
    }
    // let Quantity = parseInt(storeTableRecord['Quantity']) - 1;
    // let Status = (Quantity === 0 || Quantity < 0) ? 'Consumed' : "Partially Consumed"
    // let update = {
    //   "Consumed Quantity": 1,
    //   "lastConsumedDate": new Date().toISOString(),
    //   "Status": Status
    // }
    let consumedQty = parseInt(storeTableRecord['Consumed Quantity']) + 1;
    let remainingQty = parseInt(storeTableRecord['Quantity']) - consumedQty;

    let update = {
      "Consumed Quantity": consumedQty,
      "lastConsumedDate": new Date().toISOString(),
      "Status": remainingQty <= 0 ? 'Consumed' : 'Partially Consumed'
    };

    const bulkOperations = [
      {
        updateOne: {
          filter: property,
          update: { $set: update }
        }
      }
    ];



    try {
      if (bulkOperations.length > 0) {
        const updateResult = await db.collection(storesTable).bulkWrite(bulkOperations);
        console.log('Bulk update result:', updateResult);
      }
    } catch (error) {
      return callback({ message: `Error during bulk update in ${storesTable}: ${error.message}`, Status: 400 });
    }

    let formData;
    try {
      formData = await db.collection('AssetsForm').findOne({ _id: ObjectId.createFromHexString(formId) }, { projection: { displayField: 1 } });
      if (!formData) {
        return callback({ message: `No form data found in AssetsForm with form ID: ${formId}`, Status: 400 });
      }
    } catch (error) {
      return callback({ message: `Error retrieving form data from AssetsForm: ${error.message}`, Status: 400 });
    }
    let displayField = formData.displayField.map(field => {
      let displayObj = {};
      displayObj[field.label] = data[field.id] || "";
      return displayObj;
    });
    data['displayName'] = displayField;
    data['uniqueId'] = data['Unique Id'] || "";
    //  = generateUniqueId(data['Asset Id']);
    data['projectName'] = data.projectName;
    data['projectId'] = ObjectId.createFromHexString(data['projectId']);
    data['formId'] = ObjectId.createFromHexString(data['formId']);
    const mergedData = Assets.mergeDataWithDefaults(data, Assets[collectionName]);
    let insertResult;
    try {
      insertResult = await db.collection(collectionName).insertOne(mergedData);
      console.log("1111");
    } catch (error) {
      return callback({ message: `Error during insertion into ${collectionName}: ${error.message}`, Status: 400 });
    }

    if (insertResult.acknowledged) {
      try {
        await db.collection(collectionName).updateOne({ _id: insertResult.insertedId }, { $set: { recordId: insertResult.insertedId.toString() } });
        console.log(insertResult)
        callback({ message: 'Asset Created successfully', Status: 200, recordId: insertResult.insertedId, data: insertResult });
      } catch (error) {
        return callback({ message: `Error during update of recordId in ${collectionName}: ${error.message}`, Status: 400 });
      }
    }
  } catch {
    callback({ message: `Unexpected error: ${error.message}`, Status: 404 });
  }


}

async function AssetCreation(data, callback) {
  // Create a MongoDB session for the transaction
  const session = client.startSession();

  /**
   * Helper to abort transaction, end session,
   * and return an error via callback.
   */
  async function abortWithError(errorResponse) {
    console.log("----------------------------------aborted");
    await session.abortTransaction();
    session.endSession();
    return callback(errorResponse);
  }

  try {
    // 1. Start the transaction
    await session.startTransaction();

    // 2. Parse incoming data
    let formData = JSON.parse(data.data);
    data = { ...formData, ...data };
    delete data.operation; // remove operation if present

    // 3. Determine collection from formId
    let collectionName;
    let storeMapping = {
      [commonFunc.mdpeForms.CommercialMetersMDPE.formId]: "MDPECommercialMetersStores",
      [commonFunc.mdpeForms.CouplerMDPE.formId]: "MDPECouplerStores",
      [commonFunc.mdpeForms.DRSMDPE.formId]: "MDPEDRSStores",
      [commonFunc.mdpeForms.ElbowMDPE.formId]: "MDPEElbowStores",
      [commonFunc.mdpeForms.EndCap.formId]: "MDPEEndCapStores",
      [commonFunc.mdpeForms.MRSMDPE.formId]: "MDPEMRSStores",
      [commonFunc.mdpeForms.PEValveMDPE.formId]: "MDPEPEValveStores",
      [commonFunc.mdpeForms.PipeMDPE.formId]: "MDPECoilStores",
      [commonFunc.mdpeForms.ReducerMDPE.formId]: "MDPEReducerStores",
      [commonFunc.mdpeForms.SaddleMDPE.formId]: "MDPESaddleStores",
      [commonFunc.mdpeForms.ServiceRegulatorMDPE.formId]: "MDPEServiceRegulatorStores",
      [commonFunc.mdpeForms.TeeMDPE.formId]: "MDPETeeStores",
      [commonFunc.mdpeForms.TransitionFittingMDPE.formId]: "MDPETransitionFittingStores",
      [commonFunc.forms.Bend.formId]: "SteelBendStores",
      [commonFunc.forms.Elbow.formId]: "SteelElbowStores",
      [commonFunc.forms.Cap.formId]: "SteelCapStores",
      [commonFunc.forms.Reducer.formId]: "SteelReducerStores",
      [commonFunc.forms.Tee.formId]: "SteelTeeStores",
      [commonFunc.forms.valve.formId]: "SteelValveStores",
      [commonFunc.forms.Pipe.formId]: "SteelPipe",
    };
    try {
      collectionName = await getCollectionName(data.formId);
    } catch (err) {
      // If fetchAssetCollection fails
      return abortWithError({ status: 500, message: err.message });
    }

    // 4. Get the DB reference
    const db = client.db("AGPTRIAL");

    // 5. Upload images/signatures if needed
    const photoDetails = await db
      .collection("FieldDetails")
      .find(
        {
          formId: ObjectId.createFromHexString(data.formId.toString()),
          type: { $in: ["signature", "camera", "video"] },
        },
        { projection: { id: 1 }, session }
      )
      .toArray();

    // Example unique ID
    data.serverUniqueId = Date.now();

    // if (photoDetails.length > 0) {
    //   for (const detail of photoDetails) {
    //     const photoProperty = detail.id;
    //     if (formData[photoProperty]) {
    //       try {
    //         const fileUrl = await uploadImageToAzure(
    //           "Assets",
    //           formData[photoProperty],
    //           `${Date.now()}_${photoProperty}.jpg`
    //         );
    //         // Replace base64 with the file URL
    //         formData[photoProperty] = fileUrl;
    //         data[photoProperty] = fileUrl;
    //       } catch (error) {
    //         // Abort on upload error
    //         return abortWithError({
    //           status: 500,
    //           message: `Error uploading ${photoProperty}`,
    //         });
    //       }
    //     }
    //   }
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

            const mimeType = mimeTypeMatch[1]; // e.g., 'image/jpeg', 'video/mp4'
            let fileExtension = mimeType.split('/')[1]; // e.g., 'jpeg', 'mp4'

            // Generate a unique filename with the correct extension
            const fileName = `${Date.now()}_${photoProperty}.${fileExtension}`;

            // Upload the file to Azure
            const fileUrl = await uploadImageToAzure("Assets", base64Data, fileName);

            // Replace base64 with the file URL
            formData[photoProperty] = fileUrl;
            data[photoProperty] = fileUrl;
          } catch (error) {
            // Abort on upload error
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
        type: { $in: ['checkBox', 'select', 'dynamicdropdown', 'calendar'] }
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
            console.log(`Invalid JSON for checkBox: ${data}`);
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


    /**
     * ---------------------------------------------------------------------
     * 6. SWITCH/CASE handling by formId
     * ---------------------------------------------------------------------
     */
    // We'll use this variable to capture the insertedId from any insertOne().
    let finalInsertedId = null;

    switch (data.formId.toString()) {
      /*=====================================================================
       * STEEL FORMS
       *=====================================================================*/

      // 6.1. Elbow
      case commonFunc.forms.Elbow.formId: {
        const property = {
          "Asset Id": data["Asset Id"],
          $or: [
            { projectId: ObjectId.createFromHexString(data.projectId) },
            { projectId: data?.projectId }
          ]
        };

        const storeName = storeMapping[commonFunc.forms.Elbow.formId];
        const storesCount = await db.collection(storeName).findOne({ ...property, Status: { $eq: "Partially Consumed" } });
        if (!storesCount) {
          const dupcheck = await DuplicateCheck(collectionName, property, { session });
          if (dupcheck) {
            return abortWithError({
              message: "Elbow has already been submitted",
              status: 500,
            });
          }
        }
        // If your insertion happens inside ConsumedQuantity, you need to
        // modify ConsumedQuantity to return the insertedId, then capture it here.
        await ConsumedQuantity(
          "SteelElbowStores",
          data,
          property,
          collectionName,
          commonFunc.forms.Elbow.formId,
          async (response) => {
            if (response.status === 500) {
              return abortWithError(response);
            }
            // If ConsumedQuantity returns recordId, store it:
            if (response.Status === 200 && response.recordId) {
              finalInsertedId = response.recordId;
            }
          }
        );
        break;
      }

      // 6.2. Tee
      case commonFunc.forms.Tee.formId: {
        const property = {
          "Asset Id": data["Asset Id"],
          $or: [
            { projectId: ObjectId.createFromHexString(data?.projectId) },
            { projectId: data?.projectId }
          ]
        };

        const storeName = storeMapping[commonFunc.forms.Tee.formId];
        const storesCount = await db.collection(storeName).findOne({ ...property, Status: { $eq: "Partially Consumed" } });
        if (!storesCount) {
          const dupcheck = await DuplicateCheck(collectionName, property, { session });
          if (dupcheck) {
            return abortWithError({ message: "Tee has already been submitted", status: 500 });
          }
        }

        await ConsumedQuantity(
          "SteelTeeStores",
          data,
          property,
          collectionName,
          commonFunc.forms.Tee.formId,
          async (response) => {
            if (response.status === 500) {
              return abortWithError(response);
            }
            if (response.Status === 200 && response.recordId) {
              finalInsertedId = response.recordId;
            }
          }
        );
        break;
      }

      // 6.3. Valve
      case commonFunc.forms.valve.formId: {
        const property = {
          "Asset Id": data["Asset Id"],
          $or: [
            { projectId: ObjectId.createFromHexString(data?.projectId) },
            { projectId: data?.projectId }
          ]
        };

        const storeName = storeMapping[commonFunc.forms.valve.formId];
        const storesCount = await db.collection(storeName).findOne({ ...property, Status: { $eq: "Partially Consumed" } });
        if (!storesCount) {
          const dupcheck = await DuplicateCheck(collectionName, property, { session });
          if (dupcheck) {
            return abortWithError({ message: "Valve has already been submitted", status: 500 });
          }
        }

        await ConsumedQuantity(
          "SteelValveStores",
          data,
          property,
          collectionName,
          commonFunc.forms.valve.formId,
          async (response) => {
            if (response.status === 500) {
              return abortWithError(response);
            }
            if (response.Status === 200 && response.recordId) {
              finalInsertedId = response.recordId;
            }
          }
        );
        break;
      }

      // 6.4. Cap
      case commonFunc.forms.Cap.formId: {
        const property = {
          "Asset Id": data["Asset Id"],
          $or: [
            { projectId: ObjectId.createFromHexString(data?.projectId) },
            { projectId: data?.projectId }
          ]
        };
        const storeName = storeMapping[commonFunc.forms.Cap.formId];
        const storesCount = await db.collection(storeName).findOne({ ...property, Status: { $eq: "Partially Consumed" } });
        if (!storesCount) {
          const dupcheck = await DuplicateCheck(collectionName, property, { session });
          if (dupcheck) {
            return abortWithError({ message: "Cap has already been submitted", status: 500 });
          }
        }

        await ConsumedQuantity(
          "SteelCapStores",
          data,
          property,
          collectionName,
          commonFunc.forms.Cap.formId,
          async (response) => {
            if (response.status === 500) {
              return abortWithError(response);
            }
            if (response.Status === 200 && response.recordId) {
              finalInsertedId = response.recordId;
            }
          }
        );
        break;
      }

      // 6.5. Reducer
      case commonFunc.forms.Reducer.formId: {
        const property = {
          "Asset Id": data["Asset Id"],
          $or: [
            { projectId: ObjectId.createFromHexString(data?.projectId) },
            { projectId: data?.projectId }
          ]
        };

        const storeName = storeMapping[commonFunc.forms.Reducer.formId];
        const storesCount = await db.collection(storeName).findOne({ ...property, Status: { $eq: "Partially Consumed" } });
        if (!storesCount) {
          const dupcheck = await DuplicateCheck(collectionName, property, { session });
          if (dupcheck) {
            return abortWithError({ message: "Reducer has already been submitted", status: 500 });
          }
        }

        await ConsumedQuantity(
          "SteelReducerStores",
          data,
          property,
          collectionName,
          commonFunc.forms.Reducer.formId,
          async (response) => {
            if (response.status === 500) {
              return abortWithError(response);
            }
            if (response.Status === 200 && response.recordId) {
              finalInsertedId = response.recordId;
            }
          }
        );
        break;
      }

      // 6.6. Bend
      case commonFunc.forms.Bend.formId: {
        const property = {
          "Asset Id": data["Asset Id"],
          $or: [
            { projectId: ObjectId.createFromHexString(data?.projectId) },
            { projectId: data?.projectId }
          ]
        };

        const storeName = storeMapping[commonFunc.forms.Bend.formId];
        const storesCount = await db.collection(storeName).findOne({ ...property, Status: { $eq: "Partially Consumed" } });
        if (!storesCount) {
          const dupcheck = await DuplicateCheck(collectionName, property, { session });
          if (dupcheck) {
            return abortWithError({ message: "Bend has already been submitted", status: 500 });
          }
        }

        await ConsumedQuantity(
          "SteelBendStores",
          data,
          property,
          collectionName,
          commonFunc.forms.Bend.formId,
          async (response) => {
            if (response.status === 500) {
              return abortWithError(response);
            }
            if (response.Status === 200 && response.recordId) {
              finalInsertedId = response.recordId;
            }
          }
        );
        break;
      }

      // 6.7. Welding
      case commonFunc.forms.Welding.formId: {
        let weldJointNo = data["Weld Joint Number"];
        delete data["Weld Joint Number"];
        data["Weld Joint Number"] = `KM${data["KM"]}-${weldJointNo}`;
        try {
          let formattedDate = moment(data['Weld Date'], ["DD-MM-YYYY",
            moment.ISO_8601 // Also supports ISO formats dynamically
          ], true);
          data['Weld Date'] = new Date(formattedDate).toISOString();
        } catch (err) { }
        // data[]

        const existingWelding = await db
          .collection("SteelWelding")
          .findOne({ "Weld Joint Number": data["Weld Joint Number"], projectId: ObjectId.createFromHexString(data["projectId"]) }, { session });

        console.log(data["Weld Joint Number"]);
        if (existingWelding) {
          return abortWithError({
            message: "Welding has already been submitted for this Joint No",
            status: 500,
          });
        }
        console.log(data["Weld Joint Number"]);

        // Example usage of SteelWeldingStream
        await SteelWeldingStream(data, async (params) => {
          if (params.Status !== 200) {
            return abortWithError(params);
          }
          // If SteelWeldingStream returns recordId, capture it:
          if (params.Status === 200 && params.recordId) {
            finalInsertedId = params.recordId;
          }
        });

        // Retrieve form definition
        let formDef;
        try {
          formDef = await db
            .collection("AssetsForm")
            .findOne(
              { _id: ObjectId.createFromHexString(commonFunc.forms.Welding.formId) },
              { projection: { displayField: 1 }, session }
            );
          if (!formDef) {
            return abortWithError({
              message: `No form data found in AssetsForm with form ID: ${data.formId}`,
              Status: 400,
            });
          }
        } catch (error) {
          return abortWithError({
            message: `Error retrieving form data for welding: ${error.message}`,
            Status: 400,
          });
        }

        // Build display field
        const displayField = formDef.displayField.map((field) => {
          let displayObj = {};
          displayObj[field.label] = data[field.id] || "";
          return displayObj;
        });
        try {
          displayField.push({ "Status": data?.Status || "" });
        } catch (err) { }

        data["displayName"] = displayField;
        data["projectName"] = data.projectName;
        data["projectId"] = ObjectId.createFromHexString(data["projectId"]);
        // Example usage
        try {
          data["projectId"] = await validateAndConvertProjectId(data["projectId"]);
        } catch (error) {
          data["projectId"] = ObjectId.createFromHexString(data["projectId"]);
        }
        console.log(data["projectId"]);


        data["formId"] = ObjectId.createFromHexString(data["formId"]);

        // Example: find upstream / downstream forms
        const upstreamForm = await db
          .collection(data["upstreamTable"])
          .find({ projectName: data.projectName }, { projection: { formId: 1 }, session })
          .toArray();

        const downstreamForm = await db
          .collection(data["downstreamTable"])
          .find({ projectName: data.projectName }, { projection: { formId: 1 }, session })
          .toArray();

        data["upstreamFormId"] = upstreamForm[0]?.formId;
        data["downstreamFormId"] = downstreamForm[0]?.formId;

        // Merge data with defaults
        const mergedData = Assets.mergeDataWithDefaults(data, Assets[collectionName]);

        // Insert
        let insertResult;
        try {
          insertResult = await db.collection(collectionName).insertOne(mergedData, { session });
        } catch (error) {
          return abortWithError({
            message: `Error inserting into ${collectionName}: ${error.message}`,
            Status: 400,
          });
        }

        if (insertResult.acknowledged) {
          // Capture the insertedId
          finalInsertedId = insertResult.insertedId.toString();
          try {
            await db
              .collection(collectionName)
              .updateOne(
                { _id: insertResult.insfinalInsertedIdertedId },
                { $set: { recordId: finalInsertedId } },
                { session }
              );
          } catch (error) {
            return abortWithError({
              message: `Error updating recordId in ${collectionName}: ${error.message}`,
              Status: 400,
            });
          }
        }
        break;
      }

      /*=====================================================================
       * MDPE FORMS
       *=====================================================================*/

      // 6.8. Commercial Meters MDPE
      case commonFunc.mdpeForms.CommercialMetersMDPE.formId: {
        const property = {
          "Asset Id": data["Asset Id"],
          $or: [
            { projectId: ObjectId.createFromHexString(data?.projectId) },
            { projectId: data?.projectId }
          ]
        };

        const storeName = storeMapping[commonFunc.mdpeForms.CommercialMetersMDPE.formId];
        const storesCount = await db.collection(storeName).findOne({ ...property, Status: { $eq: "Partially Consumed" } });
        if (!storesCount) {
          const dupcheck = await DuplicateCheck(collectionName, property, { session });
          if (dupcheck) {
            return abortWithError({
              message: "Commercial Meter has already been submitted",
              status: 500,
            });
          }
        }

        await ConsumedQuantity(
          "MDPECommercialMetersStores",
          data,
          property,
          collectionName,
          commonFunc.mdpeForms.CommercialMetersMDPE.formId,
          async (response) => {
            if (response.status === 500) {
              return abortWithError(response);
            }
            if (response.Status === 200 && response.recordId) {
              finalInsertedId = response.recordId;
            }
          }
        );
        break;
      }

      // 6.9. Pipe MDPE
      // case commonFunc.mdpeForms.PipeMDPE.formId: {
      //   // -------------------------------
      //   // 1) Duplicate check with session
      //   // -------------------------------
      //   const property = {
      //     "Coil Number/Batch Number": data["Coil Number/Batch Number"],
      //     projectId: ObjectId.createFromHexString(data.projectId),
      //     // Status: {$ne: "Partially Consumed"}
      //   };

      //   // Add { session } here:

      //   const storeName = storeMapping[commonFunc.mdpeForms.PipeMDPE.formId];
      //   const storesCount = await db.collection(storeName).findOne({ ...property, Status: { $eq: "Partially Consumed" } });
      //   if (!storesCount) {
      //     const dupcheck = await DuplicateCheck(collectionName, property, { session });
      //     if (dupcheck) {
      //       return callback({
      //         message: "Pipe has already been submitted",
      //         status: 500,
      //       });
      //     }

      //   }
      //   // ------------------------------------------------
      //   // 2) Pass { session } to ConsumedLength callback
      //   // ------------------------------------------------
      //   await ConsumedLength(
      //     "MDPECoilStores",
      //     data,
      //     property,
      //     collectionName,
      //     commonFunc.mdpeForms.PipeMDPE.formId,
      //     async function (response) {
      //       if (response.Status === 200) {
      //         let coordinates;
      //         if (data.geoTagType === "Offset") {
      //           coordinates = {
      //             date: new Date().toISOString(),
      //             properties: {
      //               icon: "Pipe",
      //               formName: "Pipe",
      //               formId: new ObjectId(commonFunc.mdpeForms.PipeMDPE.formId),
      //               recordId: response.recordId,
      //               projectName: response.projectName,
      //               projectId: response.projectId,
      //               geoTagType: data.geoTagType || undefined,
      //             },
      //             geometry: {
      //               coordinates: [],
      //               type: "LineString",
      //             },
      //             type: "Feature",
      //           };

      //           // -- Start coordinate
      //           if (data.Id_4796334705) {
      //             const startCoord = data.Id_4796334705.split(",").map(Number);
      //             if (startCoord.length === 2) {
      //               coordinates.geometry.coordinates.push([startCoord[0], startCoord[1]]);
      //             }
      //           }

      //           // -- Intermediate coordinates
      //           if (Array.isArray(data["Intermediate Coordinates"])) {
      //             data["Intermediate Coordinates"].forEach((coordObj) => {
      //               if (coordObj["Intermediate Coordinate"]) {
      //                 const [lat, long] = coordObj["Intermediate Coordinate"].split(",").map(Number);
      //                 if (!isNaN(lat) && !isNaN(long)) {
      //                   coordinates.geometry.coordinates.push([lat, long]);
      //                 }
      //               }
      //             });
      //           }
      //           else if (data["Intermediate Coordinate"]) {
      //             const intermediateCoords = data["Intermediate Coordinate"].split(";");
      //             intermediateCoords.forEach((coord) => {
      //               const [lat, long] = coord.split(",").map(Number);
      //               if (!isNaN(lat) && !isNaN(long)) {
      //                 coordinates.geometry.coordinates.push([lat, long]);
      //               }
      //             });
      //           }

      //           // -- End coordinate
      //           if (data.Id_7417857381) {
      //             const endCoord = data.Id_7417857381.split(",").map(Number);
      //             if (endCoord.length === 2) {
      //               coordinates.geometry.coordinates.push([endCoord[0], endCoord[1]]);
      //             }
      //           }
      //         } else {
      //           coordinates = {
      //             date: new Date().toISOString(),
      //             properties: {
      //               icon: "Pipe",
      //               formName: "Pipe",
      //               formId: new ObjectId(commonFunc.mdpeForms.PipeMDPE.formId),
      //               recordId: response.recordId,
      //               projectName: response.projectName,
      //               projectId: response.projectId,
      //             },
      //             geometry: {
      //               coordinates: [],
      //               type: "LineString",
      //             },
      //             type: "Feature",
      //           };

      //           // -- Start coordinate
      //           if (data.Location_1919882321) {
      //             const startCoord = data.Location_1919882321.split(",").map(Number);
      //             if (startCoord.length === 2) {
      //               coordinates.geometry.coordinates.push([startCoord[0], startCoord[1]]);
      //             }
      //           }

      //           // -- Intermediate coordinates
      //           if (Array.isArray(data["Intermediate Coordinates"])) {
      //             data["Intermediate Coordinates"].forEach((coordObj) => {
      //               if (coordObj["Intermediate Coordinate"]) {
      //                 const [lat, long] = coordObj["Intermediate Coordinate"].split(",").map(Number);
      //                 if (!isNaN(lat) && !isNaN(long)) {
      //                   coordinates.geometry.coordinates.push([lat, long]);
      //                 }
      //               }
      //             });
      //           }
      //           else if (data["Intermediate Coordinate"]) {
      //             const intermediateCoords = data["Intermediate Coordinate"].split(";");
      //             intermediateCoords.forEach((coord) => {
      //               const [lat, long] = coord.split(",").map(Number);
      //               if (!isNaN(lat) && !isNaN(long)) {
      //                 coordinates.geometry.coordinates.push([lat, long]);
      //               }
      //             });
      //           }

      //           // -- End coordinate
      //           if (data.Location_2756574979) {
      //             const endCoord = data.Location_2756574979.split(",").map(Number);
      //             if (endCoord.length === 2) {
      //               coordinates.geometry.coordinates.push([endCoord[0], endCoord[1]]);
      //             }
      //           }
      //         }

      //         // --------------------------------------------------
      //         // 3) Insert with session if coordinates are valid
      //         // --------------------------------------------------
      //         if (coordinates.geometry.coordinates.length > 0) {
      //           let insertResult;
      //           try {
      //             // Add { session } here:
      //             insertResult = await db
      //               .collection("assetnetworks")
      //               .insertOne(coordinates, { session });
      //           } catch (error) {
      //             return callback({
      //               message: `Error during insertion into assteNetworks - ${collectionName}: ${error.message}`,
      //               Status: 400,
      //             });
      //           }

      //           if (insertResult.acknowledged) {
      //             try {
      //               // Add { session } here:
      //               await db
      //                 .collection(collectionName)
      //                 .updateOne(
      //                   { _id: ObjectId.createFromHexString(response.recordId.toString()) },
      //                   { $set: { recordId: response.recordId.toString(), geoData: coordinates  } },
      //                   // { session }
      //                 );

      //               callback({
      //                 message: "Asset Created successfully",
      //                 Status: 200,
      //                 recordId: insertResult.insertedId,
      //                 data: insertResult,
      //               });
      //             } catch (error) {
      //               return callback({
      //                 message: `Error during update of recordId in ${collectionName}: ${error.message}`,
      //                 Status: 400,
      //               });
      //             }
      //           }
      //         } else {
      //           try {
      //             await db
      //               .collection(collectionName)
      //               .updateOne(
      //                 { _id: ObjectId.createFromHexString(response.recordId.toString())  },
      //                 { $set: { recordId:ObjectId.createFromHexString(response.recordId.toString()),geoData: coordinates } },
      //                 // { session }
      //               );
      //             return callback({
      //               message: "Asset Created Successfully but Coordinates are missing or invalid",
      //               recordId: response.recordId,
      //               Status: 200,
      //             });
      //           } catch (error) {
      //             console.log("959-Asset.js");
      //             console.log(error);
      //             return callback({
      //               message: "Asset Created Successfully but Coordinates are missing or invalid",
      //               Status: 200,
      //             });
      //           }
      //         }
      //       } else {
      //         callback(response);
      //       }
      //     },
      //     { session }
      //   );

      //   break;
      // }

      case commonFunc.mdpeForms.PipeMDPE.formId: {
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

        // ----------------------------------------------------------------
        // Duplicate Check: Build property and verify before proceeding
        // ----------------------------------------------------------------
        const property = {
          "Coil Number/Batch Number": data["Coil Number/Batch Number"],
          $or: [
            { projectId: ObjectId.createFromHexString(data.projectId) },
            { projectId: data.projectId }
          ]
        };

        const storeName = storeMapping[commonFunc.mdpeForms.PipeMDPE.formId];
        const storesCount = await db
          .collection(storeName)
          .findOne({ ...property, Status: { $eq: "Partially Consumed" } });
        if (!storesCount) {
          const dupcheck = await DuplicateCheck(collectionName, property, { session });
          if (dupcheck) {
            return callback({
              message: "Pipe has already been submitted",
              status: 500,
            });
          }
        }



        // ----------------------------------------------------------------
        // 2) Call ConsumedLength callback with { session } to obtain asset data
        // ----------------------------------------------------------------
        await ConsumedLength(
          "MDPECoilStores",
          data,
          property,
          collectionName,
          commonFunc.mdpeForms.PipeMDPE.formId,
          async function (response) {
            if (response.Status === 200) {
              let coordinates = {}; // Will hold the asset's geometry object
              // This array will accumulate each main coordinate along with its corresponding reference data
              let referenceCoordinates = [];

              // ----------------------------------------------------------------
              // Branch based on geoTagType (Offset vs. Non-Offset)
              // ----------------------------------------------------------------

              // -------------------------
              // OFFSET BRANCH
              // -------------------------
              coordinates = {
                date: new Date(),
                properties: {
                  icon: "Pipe",
                  formName: "Pipe",
                  formId: new ObjectId(commonFunc.mdpeForms.PipeMDPE.formId),
                  recordId: response.recordId,
                  projectName: response.projectName,
                  projectId: response.projectId,
                },
                geometry: {
                  coordinates: [],
                  type: "LineString",
                },
                type: "Feature",
              };

              if (data?.geoTagType) {
                coordinates.properties.geoTagType = data.geoTagType;
              }

              // -- START COORDINATE (Offset)
              if (data.Id_4796334705) {
                const startCoord = data.Id_4796334705.split(",").map(Number);
                if (startCoord?.length === 2) {
                  coordinates.geometry.coordinates.push(startCoord);
                  // Use actual start point reference fields and source values
                  if (
                    data.Id_1741859649108 &&
                    data.Id_1741859649988 &&
                    data.Id_1741859648209 &&
                    data.Id_1741859654551 &&
                    data.Id_1741859656015 &&
                    data.Id_1741859659966
                  ) {
                    const startRefs = [
                      {
                        coordinate: data.Id_1741859649108.split(",").map(Number),
                        distance: haversineDistance(
                          startCoord,
                          data.Id_1741859649108.split(",").map(Number)
                        ),
                        source: data.Id_1741859654551,
                      },
                      {
                        coordinate: data.Id_1741859649988.split(",").map(Number),
                        distance: haversineDistance(
                          startCoord,
                          data.Id_1741859649988.split(",").map(Number)
                        ),
                        source: data.Id_1741859656015,
                      },
                      {
                        coordinate: data.Id_1741859648209.split(",").map(Number),
                        distance: haversineDistance(
                          startCoord,
                          data.Id_1741859648209.split(",").map(Number)
                        ),
                        source: data.Id_1741859659966,
                      },
                    ];
                    referenceCoordinates.push({
                      mainCoordinate: startCoord,
                      references: startRefs,
                    });
                  }
                }
              } else if (data.Location_1919882321) {
                const startCoord = data.Location_1919882321.split(",").map(Number);
                if (startCoord?.length === 2) {
                  coordinates.geometry.coordinates.push(startCoord);
                  if (
                    data.Id_1741859649108 &&
                    data.Id_1741859649988 &&
                    data.Id_1741859648209 &&
                    data.Id_1741859654551 &&
                    data.Id_1741859656015 &&
                    data.Id_1741859659966
                  ) {
                    const startRefs = [
                      {
                        coordinate: data.Id_1741859649108.split(",").map(Number),
                        distance: haversineDistance(
                          startCoord,
                          data.Id_1741859649108.split(",").map(Number)
                        ),
                        source: data.Id_1741859654551,
                      },
                      {
                        coordinate: data.Id_1741859649988.split(",").map(Number),
                        distance: haversineDistance(
                          startCoord,
                          data.Id_1741859649988.split(",").map(Number)
                        ),
                        source: data.Id_1741859656015,
                      },
                      {
                        coordinate: data.Id_1741859648209.split(",").map(Number),
                        distance: haversineDistance(
                          startCoord,
                          data.Id_1741859648209.split(",").map(Number)
                        ),
                        source: data.Id_1741859659966,
                      },
                    ];
                    referenceCoordinates.push({
                      mainCoordinate: startCoord,
                      references: startRefs,
                    });
                  }
                }
              }

              // -- INTERMEDIATE COORDINATES (Offset)
              // Two cases are handled:
              // (a) When provided as an array of objects.
              // (b) When provided as a semicolon-separated string.
              if (Array.isArray(data["Intermediate Coordinates"])) {
                // (a) Array-of-objects case:
                data["Intermediate Coordinates"].forEach((coordObj) => {
                  var interCoord;
                  if (coordObj["Intermediate Coordinate"]) {
                    interCoord = coordObj["Intermediate Coordinate"]
                      .split(",")
                      .map(Number);

                  } else if (coordObj["Id_2701322898"]) {
                    interCoord = coordObj["Id_2701322898"]
                      .split(",")
                      .map(Number);
                  }
                  if (!isNaN(interCoord[0]) && !isNaN(interCoord[1])) {
                    coordinates.geometry.coordinates.push(interCoord);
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
                          coordinate: coordObj["R1-Intermediate"]
                            .split(",")
                            .map(Number),
                          distance: haversineDistance(
                            interCoord,
                            coordObj["R1-Intermediate"].split(",").map(Number)
                          ),
                          source: coordObj["R1-Reference - Intermediate"],
                        },
                        {
                          coordinate: coordObj["R2-Intermediate"]
                            .split(",")
                            .map(Number),
                          distance: haversineDistance(
                            interCoord,
                            coordObj["R2-Intermediate"].split(",").map(Number)
                          ),
                          source: coordObj["R2-Reference - Intermediate"],
                        },
                        {
                          coordinate: coordObj["R3-Intermediate"]
                            .split(",")
                            .map(Number),
                          distance: haversineDistance(
                            interCoord,
                            coordObj["R3-Intermediate"].split(",").map(Number)
                          ),
                          source: coordObj["R3-Reference - Intermediate"],
                        },
                      ];
                      referenceCoordinates.push({
                        mainCoordinate: interCoord,
                        references: interRefs,
                      });
                    }
                  }
                });
              } else if (data["Intermediate Coordinate"]) {
                // (b) Semicolon-separated string case:
                const interCoordStrings = data["Intermediate Coordinate"].split(";");
                const ref1Strings = data["R1-Intermediate"]
                  ? data["R1-Intermediate"].split(";")
                  : [];
                const ref2Strings = data["R2-Intermediate"]
                  ? data["R2-Intermediate"].split(";")
                  : [];
                const ref3Strings = data["R3-Intermediate"]
                  ? data["R3-Intermediate"].split(";")
                  : [];
                const source1Strings = data["R1-Reference - Intermediate"]
                  ? data["R1-Reference - Intermediate"].split(";")
                  : [];
                const source2Strings = data["R2-Reference - Intermediate"]
                  ? data["R2-Reference - Intermediate"].split(";")
                  : [];
                const source3Strings = data["R3-Reference - Intermediate"]
                  ? data["R3-Reference - Intermediate"].split(";")
                  : [];

                interCoordStrings.forEach((coordStr, index) => {
                  const interCoord = coordStr.split(",").map(Number);
                  if (
                    interCoord.length === 2 &&
                    !isNaN(interCoord[0]) &&
                    !isNaN(interCoord[1])
                  ) {
                    coordinates.geometry.coordinates.push(interCoord);
                    // Mapping by index
                    const ref1 = ref1Strings[index]
                      ? ref1Strings[index].split(",").map(Number)
                      : null;
                    const ref2 = ref2Strings[index]
                      ? ref2Strings[index].split(",").map(Number)
                      : null;
                    const ref3 = ref3Strings[index]
                      ? ref3Strings[index].split(",").map(Number)
                      : null;
                    const source1 = source1Strings[index] || null;
                    const source2 = source2Strings[index] || null;
                    const source3 = source3Strings[index] || null;

                    let interRefs = [];
                    if (ref1) {
                      interRefs.push({
                        coordinate: ref1,
                        distance: haversineDistance(interCoord, ref1),
                        source: source1,
                      });
                    }
                    if (ref2) {
                      interRefs.push({
                        coordinate: ref2,
                        distance: haversineDistance(interCoord, ref2),
                        source: source2,
                      });
                    }
                    if (ref3) {
                      interRefs.push({
                        coordinate: ref3,
                        distance: haversineDistance(interCoord, ref3),
                        source: source3,
                      });
                    }
                    referenceCoordinates.push({
                      mainCoordinate: interCoord,
                      references: interRefs,
                    });
                  }
                });
              }

              // -- END COORDINATE (Offset)
              var endCoord;
              if (data.Id_7417857381) {
                endCoord = data.Id_7417857381.split(",").map(Number);
              } else if (data.Location_2756574979) {
                endCoord = data.Location_2756574979.split(",").map(Number);

              }
              if (endCoord?.length === 2) {
                coordinates.geometry.coordinates.push(endCoord);
                if (
                  data.Id_1741859776980 &&
                  data.Id_1741859779453 &&
                  data.Id_1741859778505 &&
                  data.Id_1741859783012 &&
                  data.Id_1741859785377 &&
                  data.Id_1741859781591
                ) {
                  const endRefs = [
                    {
                      coordinate: data.Id_1741859776980.split(",").map(Number),
                      distance: haversineDistance(
                        endCoord,
                        data.Id_1741859776980.split(",").map(Number)
                      ),
                      source: data.Id_1741859783012,
                    },
                    {
                      coordinate: data.Id_1741859779453.split(",").map(Number),
                      distance: haversineDistance(
                        endCoord,
                        data.Id_1741859779453.split(",").map(Number)
                      ),
                      source: data.Id_1741859785377,
                    },
                    {
                      coordinate: data.Id_1741859778505.split(",").map(Number),
                      distance: haversineDistance(
                        endCoord,
                        data.Id_1741859778505.split(",").map(Number)
                      ),
                      source: data.Id_1741859781591,
                    },
                  ];
                  referenceCoordinates.push({
                    mainCoordinate: endCoord,
                    references: endRefs,
                  });
                }
              }

              // End of geoTagType branch

              // ----------------------------------------------------------------
              // 3) Insert asset network document if valid coordinates exist
              // ----------------------------------------------------------------

              // Attach the array of referenceCoordinates to the same document
              coordinates.referenceCoordinates = referenceCoordinates;

              if (coordinates.geometry.coordinates.length > 0) {
                let insertResult;
                try {
                  insertResult = await db
                    .collection("assetnetworks")
                    .insertOne(coordinates, { session });
                } catch (error) {
                  return callback({
                    message: `Error during insertion into assetnetworks - ${collectionName}: ${error.message}`,
                    Status: 400,
                  });
                }

                if (insertResult.acknowledged) {
                  try {
                    await db.collection(collectionName).updateOne(
                      { _id: ObjectId.createFromHexString(response.recordId.toString()) },
                      { $set: { recordId: response.recordId.toString(), geoData: coordinates } }
                    );

                    // ----------------------------------------------------------------
                    // 4) (Optional) For each main coordinate, update references via helper
                    //    if you need to apply further logic or partial updates
                    // ----------------------------------------------------------------
                    // for (const ref of referenceCoordinates) {
                    //   await pushOrReplaceAssetNetworksRefCoords(
                    //     session,
                    //     insertResult.insertedId,
                    //     ref.mainCoordinate,
                    //     ref.references
                    //   );
                    // }

                    callback({
                      message: "Asset Created successfully",
                      Status: 200,
                      recordId: insertResult.insertedId,
                      data: insertResult,
                    });
                  } catch (error) {
                    return callback({
                      message: `Error during update of recordId in ${collectionName}: ${error.message}`,
                      Status: 400,
                    });
                  }
                }
              } else {
                // If no valid geometry, still update record but note missing coords
                try {
                  // Even if geometry doesn't exist, you can still store referenceCoordinates or partial data
                  coordinates.referenceCoordinates = referenceCoordinates;

                  await db.collection(collectionName).updateOne(
                    { _id: ObjectId.createFromHexString(response.recordId.toString()) },
                    { $set: { recordId: response.recordId.toString(), geoData: coordinates } }
                  );
                  return callback({
                    message: "Asset Created Successfully but Coordinates are missing or invalid",
                    recordId: response.recordId,
                    Status: 200,
                  });
                } catch (error) {
                  console.log("959-Asset.js", error);
                  return callback({
                    message: "Asset Created Successfully but Coordinates are missing or invalid",
                    Status: 200,
                  });
                }
              }
            } else {
              // If the ConsumedLength callback had an error, just propagate it
              callback(response);
            }
          },
          { session }
        );

        break;
      }


      case commonFunc.mdpeForms.CouplerMDPE.formId: {
        const property = {
          "Asset Id": data["Asset Id"],
          $or: [
            { projectId: ObjectId.createFromHexString(data?.projectId) },
            { projectId: data?.projectId }
          ]
        };

        const storeName = storeMapping[commonFunc.mdpeForms.CouplerMDPE.formId];
        const storesCount = await db.collection(storeName).findOne({ ...property, Status: { $eq: "Partially Consumed" } });
        if (!storesCount) {
          const dupcheck = await DuplicateCheck(collectionName, property, { session });
          if (dupcheck) {
            return abortWithError({
              message: "Coupler has already been submitted",
              status: 500,
            });
          }
        }

        await ConsumedQuantity(
          "MDPECouplerStores",
          data,
          property,
          collectionName,
          commonFunc.mdpeForms.CouplerMDPE.formId,
          async (response) => {
            if (response.status === 500) {
              return abortWithError(response);
            }
            if (response.Status === 200 && response.recordId) {
              finalInsertedId = response.recordId;
            }
          }
        );
        break;
      }

      // 6.11. DRS MDPE
      case commonFunc.mdpeForms.DRSMDPE.formId: {
        const property = {
          "Asset Id": data["Asset Id"],
          $or: [
            { projectId: ObjectId.createFromHexString(data?.projectId) },
            { projectId: data?.projectId }
          ]
        };

        const storeName = storeMapping[commonFunc.mdpeForms.DRSMDPE.formId];
        const storesCount = await db.collection(storeName).findOne({ ...property, Status: { $eq: "Partially Consumed" } });
        if (!storesCount) {
          const dupcheck = await DuplicateCheck(collectionName, property, { session });
          if (dupcheck) {
            return abortWithError({
              message: "DRS has already been submitted",
              status: 500,
            });
          }
        }

        await ConsumedQuantity(
          "MDPEDRSStores",
          data,
          property,
          collectionName,
          commonFunc.mdpeForms.DRSMDPE.formId,
          async (response) => {
            if (response.status === 500) {
              return abortWithError(response);
            }
            if (response.Status === 200 && response.recordId) {
              finalInsertedId = response.recordId;
            }
          }
        );
        break;
      }

      // 6.12. Elbow MDPE
      case commonFunc.mdpeForms.ElbowMDPE.formId: {
        const property = {
          "Asset Id": data["Asset Id"],
          $or: [
            { projectId: ObjectId.createFromHexString(data?.projectId) },
            { projectId: data?.projectId }
          ]
        };

        const storeName = storeMapping[commonFunc.mdpeForms.ElbowMDPE.formId];
        const storesCount = await db.collection(storeName).findOne({ ...property, Status: { $eq: "Partially Consumed" } });
        if (!storesCount) {
          const dupcheck = await DuplicateCheck(collectionName, property, { session });
          if (dupcheck) {
            return abortWithError({
              message: "Elbow has already been submitted",
              status: 500,
            });
          }
        }

        await ConsumedQuantity(
          "MDPEElbowStores",
          data,
          property,
          collectionName,
          commonFunc.mdpeForms.ElbowMDPE.formId,
          async (response) => {
            if (response.status === 500) {
              return abortWithError(response);
            }
            if (response.Status === 200 && response.recordId) {
              finalInsertedId = response.recordId;
            }
          }
        );
        break;
      }

      // 6.13. End Cap MDPE
      case commonFunc.mdpeForms.EndCap.formId: {
        const property = {
          "Asset Id": data["Asset Id"],
          $or: [
            { projectId: ObjectId.createFromHexString(data?.projectId) },
            { projectId: data?.projectId }
          ]
        };

        const storeName = storeMapping[commonFunc.mdpeForms.EndCap.formId];
        const storesCount = await db.collection(storeName).findOne({ ...property, Status: { $eq: "Partially Consumed" } });
        if (!storesCount) {
          const dupcheck = await DuplicateCheck(collectionName, property, { session });
          if (dupcheck) {
            return abortWithError({
              message: "End Cap has already been submitted",
              status: 500,
            });
          }
        }

        await ConsumedQuantity(
          "MDPEEndCapStores",
          data,
          property,
          collectionName,
          commonFunc.mdpeForms.EndCap.formId,
          async (response) => {
            if (response.status === 500) {
              return abortWithError(response);
            }
            if (response.Status === 200 && response.recordId) {
              finalInsertedId = response.recordId;
            }
          }
        );
        break;
      }

      // 6.14. MRS MDPE
      case commonFunc.mdpeForms.MRSMDPE.formId: {
        const property = {
          "Asset Id": data["Asset Id"],
          $or: [
            { projectId: ObjectId.createFromHexString(data?.projectId) },
            { projectId: data?.projectId }
          ]
        };

        const storeName = storeMapping[commonFunc.mdpeForms.MRSMDPE.formId];
        const storesCount = await db.collection(storeName).findOne({ ...property, Status: { $eq: "Partially Consumed" } });
        if (!storesCount) {
          const dupcheck = await DuplicateCheck(collectionName, property, { session });
          if (dupcheck) {
            return abortWithError({
              message: "MRS has already been submitted",
              status: 500,
            });
          }
        }

        await ConsumedQuantity(
          "MDPEMRSStores",
          data,
          property,
          collectionName,
          commonFunc.mdpeForms.MRSMDPE.formId,
          async (response) => {
            if (response.status === 500) {
              return abortWithError(response);
            }
            if (response.Status === 200 && response.recordId) {
              finalInsertedId = response.recordId;
            }
          }
        );
        break;
      }

      // 6.15. PE Valve MDPE
      case commonFunc.mdpeForms.PEValveMDPE.formId: {
        const property = {
          "Asset Id": data["Asset Id"],
          $or: [
            { projectId: ObjectId.createFromHexString(data?.projectId) },
            { projectId: data?.projectId }
          ]
        };

        const storeName = storeMapping[commonFunc.mdpeForms.PEValveMDPE.formId];
        const storesCount = await db.collection(storeName).findOne({ ...property, Status: { $eq: "Partially Consumed" } });
        if (!storesCount) {
          const dupcheck = await DuplicateCheck(collectionName, property, { session });
          if (dupcheck) {
            return abortWithError({ message: "PE Valve has already been submitted", status: 500 });
          }
        }

        await ConsumedQuantity(
          "MDPEPEValveStores",
          data,
          property,
          collectionName,
          commonFunc.mdpeForms.PEValveMDPE.formId,
          async (response) => {
            if (response.status === 500) {
              return abortWithError(response);
            }
            if (response.Status === 200 && response.recordId) {
              finalInsertedId = response.recordId;
            }
          }
        );
        break;
      }

      // 6.16. Reducer MDPE
      case commonFunc.mdpeForms.ReducerMDPE.formId: {
        const property = {
          "Asset Id": data["Asset Id"],
          $or: [
            { projectId: ObjectId.createFromHexString(data?.projectId) },
            { projectId: data?.projectId }
          ]
        };

        const storeName = storeMapping[commonFunc.mdpeForms.ReducerMDPE.formId];
        const storesCount = await db.collection(storeName).findOne({ ...property, Status: { $eq: "Partially Consumed" } });
        if (!storesCount) {
          const dupcheck = await DuplicateCheck(collectionName, property, { session });
          if (dupcheck) {
            return abortWithError({
              message: "Reducer has already been submitted",
              status: 500,
            });
          }
        }

        await ConsumedQuantity(
          "MDPEReducerStores",
          data,
          property,
          collectionName,
          commonFunc.mdpeForms.ReducerMDPE.formId,
          async (response) => {
            if (response.status === 500) {
              return abortWithError(response);
            }
            if (response.Status === 200 && response.recordId) {
              finalInsertedId = response.recordId;
            }
          }
        );
        break;
      }

      // 6.17. Saddle MDPE
      case commonFunc.mdpeForms.SaddleMDPE.formId: {
        const property = {
          "Asset Id": data["Asset Id"],
          $or: [
            { projectId: ObjectId.createFromHexString(data?.projectId) },
            { projectId: data?.projectId }
          ]
        };

        const storeName = storeMapping[commonFunc.mdpeForms.SaddleMDPE.formId];
        const storesCount = await db.collection(storeName).findOne({ ...property, Status: { $eq: "Partially Consumed" } });
        if (!storesCount) {
          const dupcheck = await DuplicateCheck(collectionName, property, { session });
          if (dupcheck) {
            return abortWithError({
              message: "Saddle has already been submitted",
              status: 500,
            });
          }
        }

        await ConsumedQuantity(
          "MDPESaddleStores",
          data,
          property,
          collectionName,
          commonFunc.mdpeForms.SaddleMDPE.formId,
          async (response) => {
            if (response.status === 500) {
              return abortWithError(response);
            }
            if (response.Status === 200 && response.recordId) {
              finalInsertedId = response.recordId;
            }
          }
        );
        break;
      }

      // 6.18. Service Regulator MDPE
      case commonFunc.mdpeForms.ServiceRegulatorMDPE.formId: {
        const property = {
          "Asset Id": data["Asset Id"],
          $or: [
            { projectId: ObjectId.createFromHexString(data?.projectId) },
            { projectId: data?.projectId }
          ]
        };

        const storeName = storeMapping[commonFunc.mdpeForms.ServiceRegulatorMDPE.formId];
        const storesCount = await db.collection(storeName).findOne({ ...property, Status: { $eq: "Partially Consumed" } });
        if (!storesCount) {
          const dupcheck = await DuplicateCheck(collectionName, property, { session });
          if (dupcheck) {
            return abortWithError({
              message: "Service Regulator has already been submitted",
              status: 500,
            });
          }
        }

        await ConsumedQuantity(
          "MDPEServiceRegulatorStores",
          data,
          property,
          collectionName,
          commonFunc.mdpeForms.ServiceRegulatorMDPE.formId,
          async (response) => {
            if (response.status === 500) {
              return abortWithError(response);
            }
            if (response.Status === 200 && response.recordId) {
              finalInsertedId = response.recordId;
            }
          }
        );
        break;
      }

      // 6.19. Transition Fitting MDPE
      case commonFunc.mdpeForms.TransitionFittingMDPE.formId: {
        const property = {
          "Asset Id": data["Asset Id"],
          $or: [
            { projectId: ObjectId.createFromHexString(data?.projectId) },
            { projectId: data?.projectId }
          ]
        };

        const storeName = storeMapping[commonFunc.mdpeForms.TransitionFittingMDPE.formId];
        const storesCount = await db.collection(storeName).findOne({ ...property, Status: { $eq: "Partially Consumed" } });
        if (!storesCount) {
          const dupcheck = await DuplicateCheck(collectionName, property, { session });
          if (dupcheck) {
            return abortWithError({
              message: "Transition Fitting has already been submitted",
              status: 500,
            });
          }
        }

        await ConsumedQuantity(
          "MDPETransitionFittingStores",
          data,
          property,
          collectionName,
          commonFunc.mdpeForms.TransitionFittingMDPE.formId,
          async (response) => {
            if (response.status === 500) {
              return abortWithError(response);
            }
            if (response.Status === 200 && response.recordId) {
              finalInsertedId = response.recordId;
            }
          }
        );
        break;
      }

      // 6.20. Tee MDPE
      case commonFunc.mdpeForms.TeeMDPE.formId: {
        const property = {
          "Asset Id": data["Asset Id"],
          $or: [
            { projectId: ObjectId.createFromHexString(data?.projectId) },
            { projectId: data?.projectId }
          ]
        };
        const storeName = storeMapping[commonFunc.mdpeForms.TeeMDPE.formId];
        const storesCount = await db.collection(storeName).findOne({ ...property, Status: { $eq: "Partially Consumed" } });
        if (!storesCount) {
          const dupcheck = await DuplicateCheck(collectionName, property, { session });
          if (dupcheck) {
            return abortWithError({ message: "Tee has already been submitted", status: 500 });
          }
        }

        await ConsumedQuantity(
          "MDPETeeStores",
          data,
          property,
          collectionName,
          commonFunc.mdpeForms.TeeMDPE.formId,
          async (response) => {
            if (response.status === 500) {
              return abortWithError(response);
            }
            if (response.Status === 200 && response.recordId) {
              finalInsertedId = response.recordId;
            }
          }
        );
        break;
      }

      /*=====================================================================
       * DEFAULT CASE (any form not covered above)
       *=====================================================================*/
      default: {
        // 6.21. Find form definition
        let formDef;
        try {
          formDef = await db
            .collection("AssetsForm")
            .findOne(
              { _id: ObjectId.createFromHexString(data.formId.toString()) },
              { projection: { displayField: 1, name: 1, objectType: 1 }, session }
            );
          if (!formDef) {
            return abortWithError({
              message: `No form data found in AssetsForm with form ID: ${data.formId}`,
              Status: 400,
            });
          }
        } catch (error) {
          return abortWithError({
            message: `Error retrieving form data: ${error.message}`,
            Status: 400,
          });
        }

        // 6.22. Build displayField
        let displayField = formDef.displayField.map((field) => {
          let displayObj = {};
          displayObj[field.label] = data[field.id] || "";
          return displayObj;
        });

        data["displayName"] = displayField;
        data["projectName"] = data.projectName;
        data["projectId"] = ObjectId.createFromHexString(data["projectId"]);
        data["formId"] = ObjectId.createFromHexString(data["formId"]);

        // 6.23. Example special handling for SteelEndPointOptional
        if (collectionName === "SteelEndPointOptional") {
          const upstream = data["Upstream Pipe"];
          data["Upstream Pipe"] = upstream;
          const property = { "Upstream Pipe": upstream };

          const dupcheck = await DuplicateCheck(collectionName, property, { session });
          if (dupcheck) {
            return abortWithError({
              message: "Upstream Pipe has already been submitted",
              status: 500,
            });
          }

          // Update SteelPipe
          await db
            .collection("SteelPipe")
            .updateOne(
              { "Pipe No": upstream },
              { $set: { downstreamWeld: "downstreamObject" } },
              { session }
            );

          data["displayName"] = [property];
        }
        // 6.24. Special handling for SteelStartPointOptional
        else if (collectionName === "SteelStartPointOptional") {
          const downstream = data["Pipe No 2(Downstream)"];
          data["Downstream Pipe"] = downstream;
          const property = { "Downstream Pipe": downstream };

          const dupcheck = await DuplicateCheck(collectionName, property, { session });
          if (dupcheck) {
            return abortWithError({
              message: "Downstream Pipe has already been submitted",
              status: 500,
            });
          }

          await db
            .collection("SteelPipe")
            .updateOne(
              { "Pipe No": downstream },
              { $set: { upstreamWeld: "upstreamObject" } },
              { session }
            );

          data["displayName"] = [property];
        }


        var schema = Assets[collectionName];
        if (!schema) {
          var FieldDetails = await db.collection("FieldDetails").find({ "formId": data.formId }, { projection: { id: 1, label: 1 } }).toArray();
          // console.log(FieldDetails);
          schema = FieldDetails.reduce((acc, item) => {
            if (item.id) {
              acc[item.id] = "";
            }
            return acc;
          }, {});
          schema['formName'] = formDef.name;
          schema['formId'] = '';
          schema['projectName'] = ''
          schema['projectId'] = ''
          schema['departmentName'] = ''
          schema['departmentId'] = '';
          schema['displayName'] = '';
          schema['equipmentType'] = [formDef.objectType];
          schema["lastUpdatedDate"] = new Date().toISOString(),
            schema["submittedTime"] = new Date().toISOString(),
            schema["isDeleted"] = false,
            schema["QA/QC Status"] = "QC Pending",
            schema["latestApprovalDate"] = null;

        }

        // 6.25. Insert the new asset
        const mergedData = Assets.mergeDataWithDefaults(data, schema);
        let insertResult;
        try {
          insertResult = await db.collection(collectionName).insertOne(mergedData, { session });
        } catch (error) {
          return abortWithError({
            message: `Error inserting into ${collectionName}: ${error.message}`,
            Status: 400,
          });
        }

        if (insertResult.acknowledged) {
          // Capture the insertedId
          finalInsertedId = insertResult.insertedId.toString();
          try {
            await db
              .collection(collectionName)
              .updateOne(
                { _id: insertResult.insertedId },
                { $set: { recordId: finalInsertedId } },
                { session }
              );
          } catch (error) {
            return abortWithError({
              message: `Error updating recordId in ${collectionName}: ${error.message}`,
              Status: 400,
            });
          }
        }
        break; // end default
      }
    } // end switch

    /**
     * ---------------------------------------------------------------------
     * 7. If we reach here, no errors occurred. Commit the transaction.
     * ---------------------------------------------------------------------
     */
    await session.commitTransaction();
    session.endSession();

    // 8. Success callback
    // Return finalInsertedId (if any). If your code sometimes inserts multiple
    // documents, decide whether to return just the last inserted ID or an array.
    return callback({
      Status: 200,
      message: "Asset Created successfully",
      recordId: finalInsertedId,
    });

  } catch (error) {
    /**
     * 9. Catch any unexpected errors, abort the transaction,
     *    end the session, and return an error response.
     */
    console.error("Transaction error in AssetCreation:", error);
    await session.abortTransaction();
    session.endSession();

    return callback({
      status: 500,
      message: error.message || "Error creating asset with transaction",
    });
  }
}


async function SteelWeldingStream(data, callback) {
  try {
    let tableDataUpstream, tablenameUpstream;
    let tableDataDownstream, tablenameDownstream;
    let bulkOperations = [];

    if (data['Pipe No 1(Upstream)']) {
      await findUniqueIdInTables(data['Pipe No 1(Upstream)'], data['upstreamTable'], "Steel", function (res) {
        if (!res.data) {
          return callback({ message: `Upstream pipe not found: ${res.message}`, Status: 400 });
        } else {
          tableDataUpstream = res.data;
          tablenameUpstream = res.table;
        }
      });
    }

    if (data['Pipe No 2(Downstream)']) {
      await findUniqueIdInTables(data['Pipe No 2(Downstream)'], data['downstreamTable'], "Steel", function (res) {
        if (!res.data) {
          return callback({ message: `Downstream pipe not found: ${res.message}`, Status: 400 });
        } else {
          tableDataDownstream = res.data;
          tablenameDownstream = res.table;
        }
      });
    }

    if (tableDataUpstream) {
      try {
        if (tableDataUpstream?.downstreamWeld && tableDataUpstream.downstreamWeld != null) {
          return callback({ message: `Upstream pipe has been consumed in other Welding`, Status: 400 });
        }
      } catch (err) {
        console.log("Error in tableDataUpstream" + err);
      }
      const update = { downstreamWeld: data['Weld Joint Number'], };
      bulkOperations.push({
        updateOne: {
          filter: { _id: tableDataUpstream._id },
          update: { $set: update }
        }
      });
    }

    if (tableDataDownstream) {
      try {
        if (tableDataDownstream?.upstreamWeld && tableDataDownstream.upstreamWeld != null) {
          return callback({ message: `Downstream pipe has been consumed in other Welding`, Status: 400 });
        }
      } catch (err) {
        console.log("Error in tableDataDownstream" + err);
      }
      const update = { upstreamWeld: data['Weld Joint Number'] };
      bulkOperations.push({
        updateOne: {
          filter: { _id: tableDataDownstream._id },
          update: { $set: update }
        }
      });
    }

    try {
      if (bulkOperations.length > 0) {
        if (tableDataUpstream) {
          const updateResultUpstream = await db.collection(tablenameUpstream).bulkWrite([bulkOperations[0]]);
          console.log('Bulk update result (Upstream):', updateResultUpstream);
        }
        if (tableDataDownstream) {
          const updateResultDownstream = await db.collection(tablenameDownstream).bulkWrite([bulkOperations[1]]);
          console.log('Bulk update result (Downstream):', updateResultDownstream);
        }
        console.log("kjdshchgwhjcwjgcvjgc");

        return callback({ message: `Successfully updated the Stream records`, Status: 200 });
      } else {
        return callback({ message: 'No updates performed. for Stream', Status: 200 });
      }
    } catch (error) {
      return callback({ message: `Error during bulk update: ${error.message}`, Status: 400 });
    }
  } catch (error) {
    return callback({ message: `Unexpected error: ${error.message}`, Status: 404 });
  }
}







// async function SteelWeldingStream(data) {
//   try {
//     let tableDataUpstream, tablenameUpstream;
//     let tableDataDownstream, tablenameDownstream;
//     let bulkOperations = [];

//     // Wrap the callback-based function in a promise for the upstream pipe.
//     if (data['Pipe No 1(Upstream)']) {
//       const upstreamResult = await new Promise((resolve, reject) => {
//         findUniqueIdInTables(data['Pipe No 1(Upstream)'], data['upstreamTable'], "Steel", (res) => {
//           if (!res.data) {
//             return reject(new Error(`Upstream pipe not found: ${res.message}`));
//           }
//           resolve(res);
//         });
//       });
//       tableDataUpstream = upstreamResult.data;
//       tablenameUpstream = upstreamResult.table;
//     }

//     // Wrap the callback-based function in a promise for the downstream pipe.
//     if (data['Pipe No 2(Downstream)']) {
//       const downstreamResult = await new Promise((resolve, reject) => {
//         findUniqueIdInTables(data['Pipe No 2(Downstream)'], data['downstreamTable'], "Steel", (res) => {
//           if (!res.data) {
//             return reject(new Error(`Downstream pipe not found: ${res.message}`));
//           }
//           resolve(res);
//         });
//       });
//       tableDataDownstream = downstreamResult.data;
//       tablenameDownstream = downstreamResult.table;
//     }

//     // Prepare bulk operations based on the data found.
//     if (tableDataUpstream) {
//       const update = { downstreamWeld: data['Weld Joint Number'] };
//       bulkOperations.push({
//         updateOne: {
//           filter: { _id: tableDataUpstream._id },
//           update: { $set: update }
//         }
//       });
//     }

//     if (tableDataDownstream) {
//       const update = { upstreamWeld: data['Weld Joint Number'] };
//       bulkOperations.push({
//         updateOne: {
//           filter: { _id: tableDataDownstream._id },
//           update: { $set: update }
//         }
//       });
//     }

//     // Execute bulk operations if any were prepared.
//     if (bulkOperations.length > 0) {
//       try {
//         if (tableDataUpstream) {
//           const updateResultUpstream = await db.collection(tablenameUpstream).bulkWrite([bulkOperations[0]]);
//           console.log('Bulk update result (Upstream):', updateResultUpstream);
//         }
//         if (tableDataDownstream) {
//           const updateResultDownstream = await db.collection(tablenameDownstream).bulkWrite([bulkOperations[1]]);
//           console.log('Bulk update result (Downstream):', updateResultDownstream);
//         }
//         console.log("kjdshchgwhjcwjgcvjgc");
//         return { message: `Successfully updated the Stream records`, Status: 200 };
//       } catch (error) {
//         throw new Error(`Error during bulk update: ${error.message}`);
//       }
//     } else {
//       return { message: 'No updates performed for Stream', Status: 400 };
//     }
//   } catch (error) {
//     throw new Error(`Unexpected error: ${error.message}`);
//   }
// }







const storeMapping = [
  "SteelBend", "SteelElbow", "SteelCap", "SteelReducer",
  "SteelTee", "SteelValve", "SteelPipe",
];











// async function SteelWeldingStreamEdit(req, data, db, session, callback) {
//   try {
//     // const session = db.client.startSession();

//     let weldObj = await db.collection('SteelWelding').findOne({ _id: ObjectId.createFromHexString(data._id) }, { session });
//     let actualWeldJoint = weldObj;
//     const weldJointNo = await db.collection('SteelWelding').findOne({ _id: ObjectId.createFromHexString(data._id) }, { session });


//     let weldIds = data['Old Joint No'] || data['Weld Joint Number'];
//     let existWeld = await db.collection('SteelWelding').findOne({ 'Weld Joint Number': { $in: [weldIds] }, _id: ObjectId.createFromHexString(data._id) }, { session });
//     if (!existWeld) {
//       const collectionName = 'SteelWelding';
//       const mergedData = Assets.mergeDataWithDefaults(data, Assets[collectionName]);
//       mergedData['ignoredRecordId'] = ObjectId.createFromHexString(data._id);
//       await db.collection('SteelWeldingIgnored').insertOne(mergedData, { session });
//       await db.collection('SteelWelding').updateOne(
//         { _id: ObjectId.createFromHexString(data._id) },
//         {
//           $set: { 'Ignored Joint No': data['Weld Joint Number'], 'Old Joint No': data['Weld Joint Number'] }
//         },
//         { session }
//       );
//       try {
//         const logData = {
//           projectName: data["projectName"],
//           projectId: ObjectId.createFromHexString(data["projectId"]),
//           departmentName: data["departmentName"],
//           recordId: weldObj["_id"],
//           "Ignored Weld Joint Number": data["Weld Joint Number"],
//           "Weld Joint Number": actualWeldJoint["Weld Joint Number"],
//           "Uploaded By": data["submittedBy"],
//           actionType: "Weld Joint Ignored",
//           "Updated Time": new Date(),
//         };

//         await db.collection("WeldEditLogs").insertOne(logData, { session });

//       } catch (err) {
//         console.error("Weld Logs could not be inserted"+err);
//         console.error("Weld Logs could not be inserted");
//       }
//       try{
//         const action = `Weld Joint Number has been Ignored for ${data['Weld Joint Number']} in the project - ${data["projectName"]}.`

//         const notificationData = {
//           assignmentName: data["formName"],
//           assignmentId: data["projectId"],
//           projectName: data["projectName"],
//           projectId: data["projectId"],
//           recordId: ObjectId.createFromHexString(data["_id"]),
//           "Weld Joint Number": data["Weld Joint Number"],
//           actionType: action,
//           status: true,
//           createdTime: new Date(),
//         };

//         await notifications.sendNotification(req, db, data, notificationData, "Welding has been Ignored", action, true);
//       }catch(err){
//         console.log("Weld Logs could not be inserted");
//       }
//       return callback({ message: `${data['Weld Joint Number']} has been Ignored`, status: 201 });
//     } else {
//       if (weldJointNo['Weld Joint Number'] !== data['Weld Joint Number']) {
//         let weldObj = await db.collection('SteelWelding').findOne({
//           'Weld Joint Number': data['Weld Joint Number'],
//           projectId: ObjectId.createFromHexString(data['projectId'])
//         }, { session });
//         if (weldObj) {
//           return callback({ message: `Duplicate Weld Joint No. found for ${data['Weld Joint Number']}`, status: 404 });
//         }
//         const response = await updateMultipleTables(weldJointNo['Weld Joint Number'], data['Weld Joint Number'], data['projectId'], session, db);
//         if (response.status !== 200) {
//           return callback(response);
//         }

//         try {

//           const logData = {
//             projectName: data["projectName"],
//             projectId: ObjectId.createFromHexString(data["projectId"]),
//             departmentName: data["departmentName"],
//             recordId: ObjectId.createFromHexString(weldObj["_id"]),
//             "Ignored Weld Joint Number": data["Weld Joint Number"],
//             "Weld Joint Number": actualWeldJoint["Weld Joint Number"],
//             "Uploaded By": data["submittedBy"],
//             actionType: "Weld Joint Ignored",
//             "Updated Time": new Date(),
//           };

//           await db.collection("WeldEditLogs").insertOne(logData, { session });

//         } catch (e) {
//           console.error("Weld Logs could not be inserted");
//         }
//       }
//     }

//     const updateWeldInfo = async (pipeKey, weldFieldToUpdate, stream) => {
//       if (weldObj[pipeKey]) {
//         let formId = weldObj[`${stream}`];

//         if (ObjectId.isValid(formId) && typeof formId === "string") {
//           formId = ObjectId.createFromHexString(formId);
//         }

//         let collection = await db.collection("FormCollection").findOne({ formId: formId }, { session });

//         if (!collection) {
//           console.error(`Collection not found for formId: ${formId}`);
//           return
//         } else if (weldObj[pipeKey] === data[pipeKey]) {
//           console.log(`${weldObj[pipeKey]} is same as ${data[pipeKey]}`);
//           return;
//         }

//         const updateData = { $set: { [weldFieldToUpdate]: null } };

//         // Perform the update in the identified collection
//         await db.collection(collection).updateOne(
//           { uniqueId: weldObj[pipeKey] },
//           updateData,
//           { session }
//         );
//         let streamData = await db.collection(collection).findOne({ uniqueId: weldObj[pipeKey] }, { session });
//         if (weldObj[pipeKey] !== data[pipeKey]) {
//           clearingGeoData(streamData._id, data['projectId'], db, function (res) {

//             if (res.Status !== 200) {
//               callback(commonFunc.errorCallback);
//               return;
//             }
//           })
//           await db.collection(collection).updateOne({ uniqueId: weldObj[pipeKey] }, { $set: { geoData: null } }, { session });
//         }


//       }
//     };

//     await updateWeldInfo("Pipe No 1(Upstream)", "downstreamWeld", "upstreamFormId", data['Weld Joint Number']);
//     await updateWeldInfo("Pipe No 2(Downstream)", "upstreamWeld", "downstreamFormId", data['Weld Joint Number']);

//     try {
//       const action = `Weld Joint Number has been updated from ${actualWeldJoint['Weld Joint Number']} to ${data['Weld Joint Number']} in the project: ${data["projectName"]}.`
//       const notificationData = {
//         assignmentName: data["formName"],
//         assignmentId: data["projectId"],
//         projectName: data["projectName"],
//         projectId: data["projectId"],
//         recordId: ObjectId.createFromHexString(data["_id"]),
//         "Weld Joint Number": data["Weld Joint Number"],
//         actionType: action,
//         status: true,
//         createdTime: new Date(),
//       };

//       await notifications.sendNotification(req, db, data, notificationData, "Weld Joint Number Updated", action, false);


//     } catch (err) {
//       console.log("Notification Failed in SteelWelding Stream Edit", err);
//     }

//     try {
//       const logData = {
//         projectName: data["projectName"],
//         projectId: ObjectId.createFromHexString(data["projectId"]),
//         departmentName: data["departmentName"],
//         recordId: weldObj["_id"],
//         "Ignored Weld Joint Number": data["Weld Joint Number"],
//         "Weld Joint Number": actualWeldJoint["Weld Joint Number"],
//         "Uploaded By": data["submittedBy"],
//         actionType: "Weld Joint Updated From Mobile",
//         "Updated Time": new Date(),
//       };

//       await db.collection("WeldEditLogs").insertOne(logData, { session });

//     } catch (err) {
//       console.error("Weld Logs could not be inserted"+err);
//       console.error("Weld Logs could not be inserted");
//     }
//     return callback({ message: "Welding Stream edited successfully", status: 200 });

//   } catch (error) {
//     console.error("SteelWeldingStreamEdit Error:", error);
//     return callback({ message: `Unexpected error: ${error.message}`, status: 500 });
//   }
// }









// async function SteelWeldingStreamEdit(data, db, session, callback) {
//   try {
//     // Ensure callback is a function before using it
//     if (typeof callback !== 'function') {
//       throw new Error('Callback is not a function');
//     }

//     let weldObj = await db.collection('SteelWelding').findOne({ _id: ObjectId.createFromHexString(data._id) }, { session });

//     const weldJointNo = await db.collection('SteelWelding').findOne({ _id: ObjectId.createFromHexString(data._id) }, { session });
//     if (weldJointNo['Weld Joint Number'] !== data['Weld Joint Number']) {
//       let weldObj = await db.collection('SteelWelding').findOne({
//         'Weld Joint Number': data['Weld Joint Number'],
//         projectId: ObjectId.createFromHexString(data['projectId'])
//       }, { session });
//       if (weldObj) {
//         return callback({ message: `Duplicate Weld Joint No. found for ${data['Weld Joint Number']}`, status: 404 });
//       }
//       const response = await updateMultipleTables(weldJointNo['Weld Joint Number'], data['Weld Joint Number'], data['projectId'], session, db);
//       if (response.status !== 200) {
//         return callback(response);
//       }
//     }

//     let weldIds = data['Old Joint No'] || data['Weld Joint Number'];
//     let existWeld = await db.collection('SteelWelding').findOne({ 'Weld Joint Number': { $in: [weldIds] }, _id: ObjectId.createFromHexString(data._id) }, { session });
//     if (!existWeld) {
//       const collectionName = 'SteelWelding';
//       const mergedData = Assets.mergeDataWithDefaults(data, Assets[collectionName]);
//       mergedData['ignoredRecordId'] = ObjectId.createFromHexString(data._id);
//       await db.collection('SteelWeldingIgnored').insertOne(mergedData, { session });
//       await db.collection('SteelWelding').updateOne(
//         { _id: ObjectId.createFromHexString(data._id) },
//         {
//           $set: { 'Ignored Joint No': data['Weld Joint Number'], 'Old Joint No': data['Weld Joint Number'] }
//         },
//         { session }
//       );
//       return callback({ message: `${data['Weld Joint Number']} has been Ignored`, status: 201 });
//     }

//     const updateWeldInfo = async (pipeKey, weldFieldToUpdate) => {
//       if (weldObj[pipeKey]) {
//         let formId = weldObj[`${pipeKey}FormId`];

//         if (ObjectId.isValid(formId) && typeof formId === "string") {
//           formId = ObjectId.createFromHexString(formId);
//         }

//         let collection = await db.collection("FormCollection").findOne({ formId: formId });

//         if (!collection) {
//           console.error(`Collection not found for formId: ${formId}`);

//           // Find first matching collection asynchronously
//           const foundCollection = await Promise.all(
//             storeMapping.map(async (collectionName) => {
//               const record = await db.collection(collectionName).findOne({ uniqueId: weldObj[pipeKey] });
//               return record ? collectionName : null;
//             })
//           );

//           // Get the first non-null collection
//           collection = foundCollection.find(collection => collection !== null);

//           if (!collection) {
//             console.error(`No matching collection found for uniqueId: ${weldObj[pipeKey]}`);
//             return; // Exit function early if no collection is found
//           }
//         }

//         const updateData = { $set: { [weldFieldToUpdate]: null } };

//         // Perform the update in the identified collection
//         await db.collection(collection).updateOne(
//           { uniqueId: weldObj[pipeKey] },
//           updateData,
//           { session }
//         );
//         let streamData = await db.collection(collection).findOne({ uniqueId: weldObj[pipeKey] }, { session });
//         if (weldObj[pipeKey] !== data[pipeKey]) {
//           // Promise-based geo data clearing function
//           return new Promise((resolve, reject) => {
//             clearingGeoData(streamData._id, data['projectId'], db, function (res) {
//               if (res.Status !== 200) {
//                 reject(new Error('Geo data clearing failed'));
//               }
//               resolve();
//             });
//           })
//             .then(() => {
//               return db.collection(collection).updateOne({ uniqueId: weldObj[pipeKey] }, { $set: { geoData: null } }, { session });
//             })
//             .catch((error) => {
//               callback(commonFunc.errorCallback);
//               console.error("Geo data clearing failed:", error);
//             });
//         }
//       }
//     };

//     // Process both Upstream & Downstream welds using Promise.all
//     await Promise.all([
//       updateWeldInfo("Pipe No 1(Upstream)", "downstreamWeld"),
//       updateWeldInfo("Pipe No 2(Downstream)", "upstreamWeld")
//     ]);

//     return callback({ message: "Welding stream edited successfully", status: 200 });

//   } catch (error) {
//     console.error("SteelWeldingStreamEdit Error:", error);
//     return callback({ message: `Unexpected error: ${error.message}`, status: 500 });
//   }
// }











// const tables = [
//   { name: "ActivityCoating", key: commonFunc.coatingWidgetIds.weldJointNumber,property:`displayName['Joint No']`},
//   { name: "ActivityNDTRadiography", key: commonFunc.radiographyWidgets.weldJointNumber,property:`displayName['Joint No']` },
//   { name: "ActivityNDTMPT", key: commonFunc.mptWidgets.weldNo,property:`displayName['Weld No']` },
//   { name: "ActivityNDTUltrasonic", key: commonFunc.ultrasonicWidgets.jointNumber,property:`displayName['Joint No']` },
//   { name: "ActivityTrenching", key: commonFunc.trenchingWidgets.weldJointNumber,property:`displayName['Joint No']` },
//   { name: "ActivityWeldingrepairactivity", key: commonFunc.weldRepairWidgetIds.weldJointNumber,property:`displayName['Joint Nos']` },
//   { name: "ActivityNDTPTOptional", key: commonFunc.ndtPtWidgetIds.jointNo ,property:`displayName['Joint No']`},
//   { name: "ActivityLowering", key: commonFunc.loweringWidgetIds.weldJointNumber ,property:`displayName['Joint Nos']`},
//   { name: "ActivityHydrotest", key: commonFunc.hydrotestWidgetIds.weldJointNumber,property:`displayName['Joint Nos']` },
//   { name: "ActivityCrossings", key: commonFunc.crossingTestWidgetIds.weldJointNumber,property:`displayName['Joint Nos']` },
//   // { name: "ActivityWelderPerformanceQualification", key: commonFunc.WelderPerformanceQualificationWidgetIds.welderId },
//   { name: "ActivityBackfilling", key: commonFunc.backFillingWidgetIds.weldJointNumber,property:`displayName['Weld Joint No']` }
// ];

// const tables = [
//   { name: "ActivityCoating", key: commonFunc.coatingWidgetIds.weldJointNumber, property: "displayName.Joint No" },
//   { name: "ActivityNDTRadiography", key: commonFunc.radiographyWidgets.weldJointNumber, property: "displayName.Joint No" },
//   { name: "ActivityNDTMPT", key: commonFunc.mptWidgets.weldNo, property: "displayName.Weld No" },
//   { name: "ActivityNDTUltrasonic", key: commonFunc.ultrasonicWidgets.jointNumber, property: "displayName.Joint No" },
//   { name: "ActivityTrenching", key: commonFunc.trenchingWidgets.weldJointNumber, property: "displayName.Joint No" },
//   { name: "ActivityWeldingrepairactivity", key: commonFunc.weldRepairWidgetIds.weldJointNumber, property: "displayName.Joint Nos" },
//   { name: "ActivityNDTPTOptional", key: commonFunc.ndtPtWidgetIds.jointNo, property: "displayName.Joint No" },
//   { name: "ActivityLowering", key: commonFunc.loweringWidgetIds.weldJointNumber, property: "displayName.Joint Nos" },
//   { name: "ActivityHydrotest", key: commonFunc.hydrotestWidgetIds.weldJointNumber, property: "displayName.Joint Nos" },
//   { name: "ActivityCrossings", key: commonFunc.crossingTestWidgetIds.weldJointNumber, property: "displayName.Joint Nos" },
//   { name: "ActivityBackfilling", key: commonFunc.backFillingWidgetIds.weldJointNumber, property: "displayName.Weld Joint No" }
// ];


async function SteelWeldingStreamEdit(req, data, db, session, callback) {
  try {
    let weldObj = await db.collection('SteelWelding').findOne({ _id: ObjectId.createFromHexString(data._id) }, { session });
    const weldJointNo = await db.collection('SteelWelding').findOne({ _id: ObjectId.createFromHexString(data._id) }, { session });
    let weldIds = data['Old Joint No'] || data['Weld Joint Number'];

    let existWeld = await db.collection('SteelWelding').findOne({ 'Weld Joint Number': { $in: [weldIds] }, _id: ObjectId.createFromHexString(data._id) }, { session });
    let action, notificationData, title, logData = {};
    if (!existWeld) {
      const collectionName = 'SteelWelding';
      const mergedData = Assets.mergeDataWithDefaults(data, Assets[collectionName]);
      mergedData['ignoredRecordId'] = ObjectId.createFromHexString(data._id);
      await db.collection('SteelWeldingIgnored').insertOne(mergedData, { session });
      await db.collection('SteelWelding').updateOne(
        { _id: ObjectId.createFromHexString(data._id) },
        {
          $set: { 'Ignored Joint No': data['Weld Joint Number'], 'Old Joint No': data['Weld Joint Number'] }
        },
        { session }
      );

      const logData = {
        projectName: data["projectName"],
        projectId: ObjectId.createFromHexString(data["projectId"]),
        departmentName: data["departmentName"],
        recordId: weldObj["_id"],
        "Ignored Weld Joint Number": data["Weld Joint Number"],
        "Current Weld Joint Number": weldObj["Weld Joint Number"],
        "Old Weld Joint Number": weldIds,
        "Updated By": data["submittedBy"],
        actionType: "Weld Joint Ignored",
        "Updated Time": new Date(),
      };

      await db.collection("WeldEditLogs").insertOne(logData, { session });

      const action = `Weld Joint Number has been Ignored for ${data['Weld Joint Number']} in the project - ${data["projectName"]}.`
      const notificationData = {
        assignmentName: data["formName"],
        assignmentId: data["projectId"],
        projectName: data["projectName"],
        projectId: data["projectId"],
        recordId: ObjectId.createFromHexString(data["_id"]),
        "Weld Joint Number": data["Weld Joint Number"],
        actionType: action,
        status: true,
        createdTime: new Date(),
      };
      try {
        await db.collection("notifications")
          .insertOne(notificationData);
        notifications.sendNotificationToTopic(data.projectId, "Welding has been Ignored", action);
      } catch (err) {
        console.error("Erron Sending notifications for Weld Ignored", err);
        await notifications.sendNotification(req, db, data, notificationData, "Welding has been Ignored", action, true);
      }
      return callback({ message: `${data['Weld Joint Number']} has been Ignored`, status: 201 });
    } else {
      if (weldJointNo['Weld Joint Number'] !== data['Weld Joint Number']) {
        let weldObj = await db.collection('SteelWelding').findOne({
          'Weld Joint Number': data['Weld Joint Number'],
          projectId: ObjectId.createFromHexString(data['projectId'])
        }, { session });

        if (weldObj) {
          return callback({ message: `Duplicate Weld Joint No. found for ${data['Weld Joint Number']}`, status: 404 });
        }

        const response = await updateMultipleTables(weldJointNo['Weld Joint Number'], data['Weld Joint Number'], data['projectId'], session, db);
        if (response.status !== 200) {
          return callback(response);
        }
        // let responseWelding;
        // await SteelWeldingStream(data, async (params) => {
        //   responseWelding = params;
        // });

        // if (responseWelding.Status !== 200) {
        //   return callback(responseWelding);
        // }

        action = `Weld Joint Number has been updated from ${weldJointNo['Weld Joint Number']} to ${data['Weld Joint Number']} in the project: ${data["projectName"]}.`
        notificationData = {
          assignmentName: data["formName"],
          assignmentId: data["projectId"],
          projectName: data["projectName"],
          projectId: data["projectId"],
          recordId: ObjectId.createFromHexString(data["_id"]),
          "Weld Joint Number": data["Weld Joint Number"],
          actionType: action,
          status: true,
          createdTime: new Date(),
        };
        try {
          await db.collection("notifications")
            .insertOne(notificationData);
          notifications.sendNotificationToTopic(data.projectId, "Weld Joint Number Updated", action);
        } catch (err) {
          console.error("Erron Sending notifications for Weld Ignored", err);
          await notifications.sendNotification(req, db, data, notificationData, "Weld Joint Number Updated", action, false);
        }
        logData = {
          projectName: data["projectName"],
          projectId: ObjectId.createFromHexString(data["projectId"]),
          departmentName: data["departmentName"],
          recordId: weldJointNo["_id"],
          "Old Weld Joint Number": weldJointNo["Weld Joint Number"],
          "Weld Joint Number": data["Weld Joint Number"],
          "Updated By": data["submittedBy"],
          actionType: "Weld Joint Updated From Mobile",
          "Updated Time": new Date(),
        };

        await db.collection("WeldEditLogs").insertOne(logData, { session });
      }
    }

    const updateWeldInfo = async (pipeKey, weldFieldToUpdate, stream, streamTable) => {
      if (weldObj[pipeKey]) {
        let formId = weldObj[`${stream}`];
        if (ObjectId.isValid(formId) && typeof formId === "string") {
          formId = ObjectId.createFromHexString(formId);
        }

        let collection = await db.collection("FormCollection").findOne({ formId: formId }, { session });

        if (!collection) {
          console.error(`Collection not found for formId: ${formId}`);
          return null;
        } else if (weldObj[pipeKey] === data[pipeKey]) {
          console.log(`${weldObj[pipeKey]} is same as ${data[pipeKey]}`);
          return null;
        }



        const updateData = { $set: { [weldFieldToUpdate]: null } };
        collection = collection.collectionName;
        let streamData = await db.collection(collection).findOne({ uniqueId: weldObj[pipeKey] }, { session });

        if (weldObj[pipeKey] !== data[pipeKey]) {

          let newstreamData = await db.collection(collection).findOne({ uniqueId: data[pipeKey] }, { session });

          // clearingGeoData(collection, streamData, newstreamData, weldObj, data['projectId'], db, session, weldFieldToUpdate, function (res) {
          //   if (res.Status !== 200) {              
          //     return res;
          //   }
          // })

          function clearingGeoDataPromise(...args) {
            return new Promise((resolve) => {
              clearingGeoData(...args, (res) => resolve(res));
            });
          }

          const result = await clearingGeoDataPromise(
            collection, streamData, newstreamData, weldObj,
            data['projectId'], db, session, weldFieldToUpdate
          );

          if (result?.Status !== 200) {
            return result; // ✅ this now bubbles up correctly
          }
          // await db.collection(collection).updateOne({ uniqueId: weldObj[pipeKey] }, { $set: { geoData: null } }, { session });
        }

        await db.collection(collection).updateOne(
          { uniqueId: weldObj[pipeKey] },
          updateData,
          { session }
        );
        await db.collection(data[streamTable]).updateOne(
          { uniqueId: data[pipeKey] },
          { $set: { [weldFieldToUpdate]: data['Weld Joint Number'] } },
          { session }
        );
        return { "Old": weldObj[pipeKey], "New": data[pipeKey] };
      }
    };

    let upstreamWeld = await updateWeldInfo("Pipe No 1(Upstream)", "downstreamWeld", "upstreamFormId", "upstreamTable");
    if (upstreamWeld?.Status === 400) {
      return callback(upstreamWeld);
    }
    let downstreamWeld = await updateWeldInfo("Pipe No 2(Downstream)", "upstreamWeld", "downstreamFormId", "downstreamTable");
    if (downstreamWeld?.Status === 400) {
      return callback(downstreamWeld);
    }
    if (upstreamWeld || downstreamWeld) {
      if (upstreamWeld && downstreamWeld) {
        action = `Upstream and Downstream have been updated from ${upstreamWeld["Old"]} to ${upstreamWeld["New"]} and ${downstreamWeld["Old"]} to ${downstreamWeld["New"]} in the project: ${data["projectName"]}.`;
      } else if (upstreamWeld) {
        action = `Upstream has been updated from ${upstreamWeld["Old"]} to ${upstreamWeld["New"]} in the project: ${data["projectName"]}.`;
      } else if (downstreamWeld) {
        action = `Downstream has been updated from ${downstreamWeld["Old"]} to ${downstreamWeld["New"]} in the project: ${data["projectName"]}.`;
      }
      notificationData = {
        assignmentName: data["formName"],
        assignmentId: data["projectId"],
        projectName: data["projectName"],
        projectId: data["projectId"],
        recordId: ObjectId.createFromHexString(data["_id"]),
        "Weld Joint Number": data["Weld Joint Number"],
        actionType: action,
        status: true,
        "Updated Time": new Date(),
      };
      logData = {
        projectName: data["projectName"],
        projectId: ObjectId.createFromHexString(data["projectId"]),
        departmentName: data["departmentName"],
        recordId: weldJointNo["_id"],
        "Weld Joint Number": data["Weld Joint Number"],
        "Uploaded By": data["submittedBy"],
        actionType: action,
        "Updated By": data.submittedBy,
        "Updated Time": new Date(),
      };
      if (upstreamWeld) {
        notificationData['Old Upstream'] = upstreamWeld["Old"];
        notificationData['New Upstream'] = upstreamWeld["New"];
        logData['Old Upstream'] = upstreamWeld["Old"];
        logData['New Upstream'] = upstreamWeld["New"];
      }
      if (downstreamWeld) {
        notificationData['Old Downstream'] = downstreamWeld["Old"];
        notificationData['New Downstream'] = downstreamWeld["New"];
        logData['Old Downstream'] = downstreamWeld["Old"];
        logData['New Downstream'] = downstreamWeld["New"];
      }
      title = `${upstreamWeld && downstreamWeld ? "Upstream and Downstream" : downstreamWeld ? "Downstream" : "Upstream"} has been Updated for ${data["Weld Joint Number"]}.`
      try {
        await db.collection("notifications")
          .insertOne(notificationData);
        notifications.sendNotificationToTopic(data.projectId, title, action);
      } catch (err) {
        console.error("Erron Sending notifications for Weld U/D Change", err);
        await notifications.sendNotification(req, db, data, notificationData, title, action, false);
      }

      await db.collection("WeldEditLogs").insertOne(logData, { session });

    }



    return callback({ message: "Welding Stream edited successfully", status: 200 });

  } catch (error) {
    console.error("SteelWeldingStreamEdit Error:", error);
    return callback({ message: `Unexpected error: ${error.message}`, status: 500 });
  }
}

const tables = [
  {
    name: "ActivityCoating",
    key: commonFunc.coatingWidgetIds.weldJointNumber,
    displayArray: "displayName",
    displayField: "Joint Number"
  },
  {
    name: "ActivityNDTRadiography",
    key: commonFunc.radiographyWidgets.weldJointNumber,
    displayArray: "displayName",
    displayField: "Joint No"
  },
  {
    name: "ActivityNDTMPT",
    key: commonFunc.mptWidgets.weldNo,
    displayArray: "displayName",
    displayField: "Weld No"
  },
  {
    name: "ActivityNDTUltrasonic",
    key: commonFunc.ultrasonicWidgets.jointNumber,
    displayArray: "displayName",
    displayField: "Joint No"
  },
  {
    name: "ActivityTrenching",
    key: commonFunc.trenchingWidgets.weldJointNumber,
    displayArray: "displayName",
    displayField: "Joint Nos"
  },
  {
    name: "ActivityWeldingrepairactivity",
    key: commonFunc.weldRepairWidgetIds.weldJointNumber,
    displayArray: "displayName",
    displayField: "Weld Joint Number"
  },
  {
    name: "ActivityNDTPTOptional",
    key: commonFunc.ndtPtWidgetIds.jointNo,
    displayArray: "displayName",
    displayField: "Joint No"
  },
  {
    name: "ActivityLowering",
    key: commonFunc.loweringWidgetIds.weldJointNumber,
    displayArray: "displayName",
    displayField: "Joint Nos"
  },
  {
    name: "ActivityHydrotest",
    key: commonFunc.hydrotestWidgetIds.weldJointNumber,
    displayArray: "displayName",
    displayField: "Joint Nos"
  },
  {
    name: "ActivityCrossings",
    key: commonFunc.crossingTestWidgetIds.weldJointNumber,
    displayArray: "displayName",
    displayField: "Joint Nos"
  },
  {
    name: "ActivityBackfilling",
    key: commonFunc.backFillingWidgetIds.weldJointNumber,
    displayArray: "displayName",
    displayField: "Joint Nos"
  }
];



async function SteelWeldingEditQualityUser(req, data, db, session, callback) {
  try {
    // const session = db.client.startSession();

    let weldObj = await db.collection('SteelWelding').findOne({ _id: ObjectId.createFromHexString(data._id) }, { session });
    let actualWeldJoint = weldObj

    let updateTablesResponse = { status: 500 };
    const weldJointNo = await db.collection('SteelWelding').findOne({ _id: ObjectId.createFromHexString(data._id) }, { session });
    if (weldJointNo['Weld Joint Number'] !== data['Weld Joint Number']) {
      let weldObj = await db.collection('SteelWelding').findOne({
        'Weld Joint Number': data['Weld Joint Number'],
        $or: [
          { projectId: ObjectId.createFromHexString(data["projectId"]) },
          { projectId: data["projectId"] }
        ]
      }, { session });
      if (weldObj) {
        return callback({ message: `Duplicate Weld Joint No. found for ${data['Weld Joint Number']}`, status: 404 });
      }
      const response = await updateMultipleTables(weldJointNo['Weld Joint Number'], data['Weld Joint Number'], data['projectId'], session, db);
      if (response.status !== 200) {
        return callback(response);
      } else {
        updateTablesResponse = { ...updateTablesResponse, sendNotify: true };
        // Assume data contains updated values and actualWeldJoint contains old values

        const logData = {
          projectName: data["projectName"],
          projectId: ObjectId.createFromHexString(data["projectId"]),      // The ID of the project
          departmentName: data["departmentName"], // The name of the department   // The ID of the department
          "Weld Joint Number": data["Weld Joint Number"], // New weld joint number
          "Old Weld Joint Number": actualWeldJoint["Weld Joint Number"], // Old weld joint number
          "Updated By": data["submittedBy"],
          actionType: "Weld Joint Number Updated in Web", // Action description
          "Updated Time": new Date(), // Current timestamp of the action
        };

        // Insert the log into the "weldEditLogs" collection in MongoDB
        await db.collection("WeldEditLogs").insertOne(logData, { session });

        console.log("Weld edit log submitted successfully:", logData);

      }
    }


    const updateWeldInfo = async (pipeKey, weldFieldToUpdate, stream, jointNumber) => {
      if (weldObj[pipeKey]) {
        let formId = weldObj[`${stream}`];

        if (ObjectId.isValid(formId) && typeof formId === "string") {
          formId = ObjectId.createFromHexString(formId);
        }

        let collection = await db.collection("FormCollection").findOne({ formId: formId }, { session });

        if (!collection) {
          console.error(`Collection not found for formId: ${formId}`);
          return
        } else {
          const updateData = { $set: { [weldFieldToUpdate]: jointNumber } };
          await db.collection(collection.collectionName).updateOne(
            { uniqueId: weldObj[pipeKey] },
            updateData,
            { session }
          );
        }
      }
    };

    await updateWeldInfo("Pipe No 1(Upstream)", "downstreamWeld", "upstreamFormId", data['Weld Joint Number']);
    await updateWeldInfo("Pipe No 2(Downstream)", "upstreamWeld", "downstreamFormId", data['Weld Joint Number']);

    let responseSending = { message: "Welding stream edited successfully", status: 200 }


    if (updateTablesResponse.status !== 200) {
      responseSending = { ...responseSending, ...updateTablesResponse };
    }
    console.log(responseSending);

    await mail.sendEmailToQualityUser(db, req?.user?.id, session, weldObj, `Weld Joint Number has been updated from ${actualWeldJoint['Weld Joint Number']} to ${data['Weld Joint Number']} in the project: ${data["projectName"]}.`, "Welding has been Updated");


    return callback(updateTablesResponse);

  } catch (error) {
    console.error("SteelWeldingEditQualityUser Error:", error);
    return callback({ message: `Unexpected error: ${error.message}`, status: 500 });
  }
}

async function updateMultipleTables(commonValue, newPropertyValue, projectId, session, db) {

  // console.log(tables);

  try {
    const bulkOperations = tables.map(table => ({
      updateOne: {
        filter: {
          [table.key]: commonValue, // Match common value in different keys          
          $or: [
            { projectId: projectId },
            { projectId: ObjectId.createFromHexString(projectId.toString()) }
          ],
        },
        update: [
          {
            $set: {
              [table.key]: {
                $cond: {
                  if: { $isArray: `$${table.key}` },  // If it's an array
                  then: {
                    $map: {
                      input: `$${table.key}`,
                      as: "item",
                      in: {
                        $cond: {
                          if: { $eq: ["$$item", commonValue] },
                          then: newPropertyValue,
                          else: "$$item"
                        }
                      }
                    }
                  },
                  else: newPropertyValue  // If it's a string, replace it directly
                }
              },
              "QA/QC Status": "QC Pending",
              [table.displayArray]: {
                $map: {
                  input: `$${table.displayArray}`,
                  as: "item",
                  in: {
                    $cond: [
                      {
                        $and: [
                          { $eq: [{ $type: "$$item" }, "object"] },
                          {
                            $cond: [
                              { $eq: [{ $type: `$$item.${table.displayField}` }, "array"] },
                              { $in: [commonValue, `$$item.${table.displayField}`] },
                              { $eq: [`$$item.${table.displayField}`, commonValue] }
                            ]
                          }
                        ]
                      },
                      {
                        $mergeObjects: [
                          "$$item",
                          {
                            [table.displayField]: {
                              $cond: [
                                { $eq: [{ $type: `$$item.${table.displayField}` }, "array"] },
                                {
                                  $map: {
                                    input: `$$item.${table.displayField}`,
                                    as: "val",
                                    in: {
                                      $cond: [
                                        { $eq: ["$$val", commonValue] },
                                        newPropertyValue,
                                        "$$val"
                                      ]
                                    }
                                  }
                                },
                                newPropertyValue
                              ]
                            }
                          }
                        ]
                      },
                      "$$item"
                    ]
                  }
                }
              }

            }
          }
        ],
        upsert: false  // Avoid inserting if not found
      }
    }));

    console.log(new Date().toISOString());
    const updateResults = await Promise.allSettled(
      tables.map(table => db.collection(table.name).bulkWrite(bulkOperations, { session }))
    );
    console.log(new Date().toISOString());

    // const modifiedTables = updateResults
    //   .filter(result => result.status === "fulfilled" && result.value.modifiedCount > 0)
    //   .map(result => result.value);
    // console.log(modifiedTables);




    try {
      for (const table of tables) {
        const collection = db.collection(table.name);

        const matchedDocs = await collection
          .find({
            [table.key]: newPropertyValue,
            $or: [
              { projectId: projectId },
              { projectId: ObjectId.createFromHexString(projectId.toString()) }
            ],
            projectId: ObjectId.createFromHexString(projectId)
          })
          .project({ _id: 1 })
          .toArray();

        if (matchedDocs.length === 0) continue;

        const ids = matchedDocs.map(doc => doc._id);
        await db.collection("QCWorkflows").updateMany(
          { recordId: { $in: ids } },
          { $set: { isDeleted: true } },
          { session }
        );
      }
    } catch (qcError) {
      console.error("Error updating QCWorkflows:", qcError);
    }

    const successTables = updateResults.filter(result => result.status === "fulfilled" && result.value.modifiedCount > 0).length;
    const failedTables = updateResults.filter(result => result.status === "rejected" && result.value.modifiedCount > 0);

    if (failedTables.length > 0) {
      console.error("Some tables failed to update:", failedTables.map(err => err.reason));
    }
    return { status: 200, message: `Updated ${successTables} tables successfully`, failedTables, successTables };
  } catch (error) {
    console.error(" Error updating tables:", error);
    return ({ message: `Internal Server Error in Weld Joint Changing: ${error}`, status: 500 });
  }
}


// async function clearingGeoData(recordId, projectId, db, session,weldObj, callback) {

//   try {
//     const assetNetworks = db.collection('assetnetworks'); // Collection for asset networks

//     // Delete query using recordId and projectId
//     const deleteQuery = {
//       "properties.recordId": recordId,
//       "properties.projectId": ObjectId.createFromHexString(projectId)
//     };


//     const result = await assetNetworks.deleteOne({ deleteQuery }, { session });

//     // Callback with operation status
//     if (result.deletedCount > 0) {
//       console.log("Geo data deleted successfully");
//       return callback({ status: 200 });
//     } else {
//       console.log("No matching geo data found");
//       return callback({ status: 500, message: "Not updated" });
//     }
//   } catch (err) {
//     console.error("Error in clearingGeoData:", err);
//     return { status: 500, message: "Error in clearingGeoData" + err };
//   }
// }
/**
 *  ───────────────
 *  • oldPipeRecordId  – recordId of the pipe you are updating (LineString)
 *  • weldRecordId     – recordId of the weld Point  (may be null / undefined)
 *  • projectId        – common projectId for both
 *  • streamLine       – "DownstreamWeld"  OR  "UpstreamWeld"
 *  • callback         – (result)  where result = {status: <number>, message?: string}
 */
async function clearingGeoData(
  mainCollection,
  oldPipeRecord,
  newPipeRecord,
  weldRecord,
  projectId,
  db,
  session,
  streamLine,
  callback
) {
  /* helpers --------------------------------------------------------------- */
  const assetNetworks = db.collection("assetnetworks");
  const collectionMain = db.collection(mainCollection);


  const q = (id) => ({
    $or: [
      { "properties.recordId": id },
      { "properties.recordId": ObjectId.createFromHexString(id.toString()) }
    ]
    // "properties.projectId": ObjectId.createFromHexString(projectId.toString())
  });

  const ensure = (cond, msg) => {
    if (!cond) return callback({ Status: 400, message: msg });
  };

  const isDownstream = streamLine.includes("downstreamWeld");

  try {
    const oldPipe = await assetNetworks.findOne(q(oldPipeRecord._id), { session });
    const newPipe = await assetNetworks.findOne(q(newPipeRecord._id), { session });

    if (oldPipe) {
      const { geometry: pipeGeom } = oldPipe;

      if (pipeGeom.coordinates.length > 1 && oldPipeRecord.upstreamWeld !== null && oldPipeRecord.downstreamWeld !== null) {
        isDownstream ? pipeGeom.coordinates.pop()
          : pipeGeom.coordinates.shift();
        await assetNetworks.updateOne(
          { _id: oldPipe._id },
          { $set: { "geometry.coordinates": pipeGeom.coordinates } },
          { session }
        );
        await collectionMain.updateOne(
          { _id: oldPipeRecord._id },
          { $set: { "geoData.geometry.coordinates": pipeGeom.coordinates } },
          { session }
        );
      } else if (oldPipeRecord.upstreamWeld === null || oldPipeRecord.downstreamWeld === null) {
        await assetNetworks.deleteOne(
          { _id: oldPipe._id },
          { session }
        );
        await collectionMain.updateOne(
          { _id: oldPipeRecord._id },
          { $set: { "geoData": null } },
          { session }
        );
      } else {
        return callback({ Status: 400, message: `${streamLine} for ${oldPipeRecord.formName} not contains proper coordinates` });
      }
    } else {
      return callback({ Status: 400, message: `${streamLine} not Found` });
    }
    const weldDoc = await assetNetworks.findOne(q(weldRecord._id), { session });
    if (weldDoc) {
      const { geometry: weldGeom } = weldDoc;
      ensure(Array.isArray(weldGeom.coordinates) &&
        weldGeom.coordinates.length === 2 &&
        !isNaN(weldGeom.coordinates[0]) &&
        !isNaN(weldGeom.coordinates[1]),
        "Invalid weld coordinate");

      if (newPipe) {
        const { geometry: pipeGeom } = newPipe;
        if (pipeGeom.coordinates.length > 1 && newPipeRecord.upstreamWeld !== null && newPipeRecord.downstreamWeld !== null) {
          return callback({ Status: 400, message: `${streamLine} for ${newPipeRecord.formName} already contains proper coordinates` });
        } else if (pipeGeom.coordinates.length === 1 && (newPipeRecord.upstreamWeld !== null || newPipeRecord.downstreamWeld !== null)) {
          isDownstream ? pipeGeom.coordinates.push(weldGeom.coordinates)
            : pipeGeom.coordinates.unshift(weldGeom.coordinates);
        } else {
          return callback({ Status: 400, message: `${streamLine} for ${newPipeRecord.formName} not contains proper coordinates` });
        }
        await assetNetworks.updateOne(
          { _id: newPipe._id },
          { $set: { "geometry.coordinates": pipeGeom.coordinates } },
          { session }
        );
        await collectionMain.updateOne(
          { _id: newPipeRecord._id },
          { $set: { "geoData.geometry.coordinates": pipeGeom.coordinates } },
          { session }
        );
      } else {
        const newWeldDoc = JSON.parse(JSON.stringify(weldDoc));
        delete newWeldDoc._id;
        newWeldDoc.properties.icon = newPipeRecord.formName;
        newWeldDoc.properties.formName = newPipeRecord.formName;
        newWeldDoc.properties.formId = newPipeRecord.formId;
        newWeldDoc.properties.recordId = newPipeRecord._id;
        newWeldDoc.date = new Date();
        newWeldDoc.geometry.type = newPipeRecord.formName === "Pipe" ? "Line String" : "Point";
        newWeldDoc.type = "Feature";

        await assetNetworks.insertOne(newWeldDoc, { session });


        await collectionMain.updateOne(
          { _id: newPipeRecord._id },
          { $set: { "geoData": newWeldDoc } },
          { session }
        );
      }
    }
    return callback({ Status: 200 });

  } catch (err) {
    console.error("Geo update error:", err.message);
    return callback({ Status: 400, message: err.message });
  }
}



async function updateMultipleTablesDelete(req, id, db, session) {
  const ids = ObjectId.createFromHexString(id);

  let responseMessage;

  try {
    await session.withTransaction(async () => {
      const weldJointRecord = await db.collection("SteelWelding").findOne(
        { _id: ids },
        { session }
      );
      // await mail.sendEmailToQualityUser(db,req.user.id,session,weldJointRecord, "action", "Welding has been Deleted");

      if (!weldJointRecord || !weldJointRecord["Weld Joint Number"]) {
        console.error("Error: No matching Weld Joint Number found.");
        await session.abortTransaction();
        responseMessage = { status: 500, message: "No matching Weld Joint Number found for the given ID." };
        return responseMessage;
      }

      // const bulkOperations = tables.map(table => ({
      //   updateOne: {
      //     filter: { [table.key]: commonValue["Weld Joint Number"] },
      //     update: { $set: { isDeleted: true } },
      //     upsert: false
      //   }
      // }));

      // Uncomment below to perform hard delete instead of soft delete
      // const bulkOperations = tables.map(table => ({
      //   deleteMany: {
      //     filter: { [table.key]: weldJointRecord["Weld Joint Number"],projectId:weldJointRecord["projectId"] },
      //   }
      // }));

      // const updateResults = await Promise.allSettled(
      //   tables.map(table => db.collection(table.name).bulkWrite(bulkOperations, { session }))
      // );


      // Tables that need both update and delete operations
      const targetTables = [
        "ActivityHydrotest",
        "ActivityCrossings",
        "ActivityLowering",
        "ActivityBackfilling",
        "ActivityTrenching"
      ];
      const Jointno = weldJointRecord["Weld Joint Number"];

      const results = await Promise.allSettled(
        tables.map((table) => {
          const operations = [];

          // If the table requires the array update (pull out the weld joint)
          if (targetTables.includes(table.name)) {
            operations.push({
              updateMany: {
                filter: {
                  [table.key]: weldJointRecord["Weld Joint Number"],
                  $or: [
                    { projectId: weldJointRecord["projectId"] },
                    { projectId: ObjectId.createFromHexString(weldJointRecord["projectId"].toString()) }
                  ],
                  $expr: {
                    $gt: [
                      { $size: { $ifNull: [`$${table.key}`, []] } },
                      1
                    ]
                  }
                },
                // update: {
                //   $pull: {
                //     // This pulls the specific weld joint number out of the array
                //     [table.key]: weldJointRecord["Weld Joint Number"]
                //   },                

                // }
                update: {
                  $pull: {
                    // 1) Remove `weldJointNumber` from the main array
                    [table.key]: weldJointRecord["Weld Joint Number"],

                    // 2) Remove `Jointno` from the nested array field (table.displayField)
                    //    inside each object of table.displayArray.
                    [`${table.displayArray}.$[elem].${table.displayField}`]: Jointno
                  }
                },
                // arrayFilters let us specify conditions for the nested array
                arrayFilters: [
                  {
                    [`elem.${table.displayField}`]: { $in: [Jointno] }
                  }
                ]
              }
            });
          }

          // Delete operation: remove documents where:
          //   1) The field is exactly the weld joint string; OR
          //   2) The field is an array of size 1 (that presumably contains only that weld joint).
          //
          // We use $expr to handle the "array has exactly one element" condition.
          operations.push({
            deleteMany: {
              filter: {
                [table.key]: weldJointRecord["Weld Joint Number"],
                $or: [
                  { projectId: weldJointRecord["projectId"] },
                  { projectId: ObjectId.createFromHexString(weldJointRecord["projectId"].toString()) }
                ],
                // projectId: weldJointRecord["projectId"],
                $expr: {
                  $or: [
                    // If it's a string, compare directly
                    { $eq: [`$${table.key}`, weldJointRecord["Weld Joint Number"]] },
                    // If it's an array with exactly one element, delete the whole document
                    { $eq: [{ $size: { $ifNull: [`$${table.key}`, []] } }, 1] }
                  ]
                }
              }
            }
          });

          // If no operations apply for this table (which is rare),
          // skip the bulkWrite entirely to avoid empty calls
          if (!operations.length) return Promise.resolve(null);

          // Execute both operations in one bulkWrite for this table
          return db.collection(table.name).bulkWrite(operations, { session });
        })
      );










      const updateWeldInfo = async (pipeKey, weldFieldToUpdate, stream) => {
        if (weldJointRecord[pipeKey]) {
          let formId = weldJointRecord[`${stream}`];

          if (ObjectId.isValid(formId) && typeof formId === "string") {
            formId = ObjectId.createFromHexString(formId);
          }

          let collection = await db.collection("FormCollection").findOne({ formId: formId }, { session });

          if (!collection) {
            console.error(`Collection not found for formId: ${formId}`);
            return
          } else {
            const updateData = { $set: { [weldFieldToUpdate]: null } };

            try {
              collection = collection.collectionName;
              function clearingGeoDataPromise(...args) {
                return new Promise((resolve) => {
                  clearingGeoDataForDelete(...args, (res) => resolve(res));
                });
              }

              let streamData = await db.collection(collection).findOne({ uniqueId: weldJointRecord[pipeKey] }, { session });
              const result = await clearingGeoDataPromise(
                collection, streamData, db, session, weldFieldToUpdate
              );

              if (result?.Status !== 200) {
                return result;
              }
            } catch (err) {
              console.error(`error while deleting the ${weldJointRecord[pipeKey]} geoData`)
            }
            await db.collection(collection).updateOne(
              { uniqueId: weldJointRecord[pipeKey] },
              updateData,
              { session }
            );
          }
        }
      };

      await updateWeldInfo("Pipe No 1(Upstream)", "downstreamWeld", "upstreamFormId");
      await updateWeldInfo("Pipe No 2(Downstream)", "upstreamWeld", "downstreamFormId");

      await db.collection("assetnetworks").deleteOne({ "properties.recordId": weldJointRecord["_id"] }, { session });

      // const failedTables = updateResults.filter(result => result.status === "rejected");

      // if (failedTables.length > 0) {
      //   console.error("Some tables failed to update:", failedTables.map(err => err.reason));
      //   await session.abortTransaction();
      //   responseMessage = { status: 500, message: "One or more table updates failed in Activities, transaction aborted." };
      //   return responseMessage;
      // }


      const users = await db.collection("Users").findOne({ "username": req?.user?.id });

      const logData = {
        projectName: weldJointRecord["projectName"],
        projectId: weldJointRecord["projectId"],
        departmentName: weldJointRecord["departmentName"],
        recordId: weldJointRecord["_id"],
        "Weld Joint Number": weldJointRecord["Weld Joint Number"],
        "Updated By": users ? `${users?.name} ${users?.lastname} ` : "Unknown",
        actionType: "Welding has been Deleted",
        "Updated Time": new Date()
      };

      await db.collection("WeldEditLogs").insertOne(logData, { session });

      const action = `Welding has been Deleted for Joint Number : ${weldJointRecord['Weld Joint Number']} in the project - ${weldJointRecord["projectName"]}.`
      const notificationData = {
        assignmentName: weldJointRecord["formName"],
        assignmentId: weldJointRecord["projectId"],
        projectName: weldJointRecord["projectName"],
        projectId: weldJointRecord["projectId"],
        recordId: weldJointRecord["_id"],
        "Weld Joint Number": weldJointRecord["Weld Joint Number"],
        actionType: action,
        status: true,
        createdTime: new Date(),
      };

      console.log(new Date().toISOString());
      try {
        await db.collection("notifications")
          .insertOne(notificationData);
        notifications.sendNotificationToTopic(weldJointRecord["projectId"], "Welding has been Deleted", action);
      } catch (err) {
        console.error("Erron Sending notifications for Weld Deleted", err);
        await notifications.sendNotification(req, db, weldJointRecord, notificationData, "Welding has been Deleted", action, false);
      }
      console.log(new Date().toISOString());
      await mail.sendEmailToQualityUser(db, req?.user?.id, session, weldJointRecord, action, "Welding has been Deleted");

      console.log(new Date().toISOString());


      // const modifyResult = await db.collection("SteelWelding").updateOne(
      //   { _id: ids },
      //   { $set: { isDeleted: true } },
      //   { session }
      // );

      // if (modifyResult.matchedCount === 0) {
      //   console.error("Failed to modify SteelWelding, aborting transaction.");
      //   await session.abortTransaction();
      //   responseMessage = { status: 500, message: "Failed to modify SteelWelding, transaction aborted." };
      //   return responseMessage;
      // }

      //  If everything is successful, commit the transaction
      // await session.commitTransaction();
      // responseMessage = { status: 200, message: `Marked as deleted in tables and modified SteelWelding successfully.` };
      try {
        const assetNetworks = db.collection('assetnetworks');
        const deleteQuery = {
          "properties.recordId": weldJointRecord._id,
          "properties.projectId": ObjectId.createFromHexString(weldJointRecord.projectId.toString())
        };
        await assetNetworks.deleteOne({ deleteQuery }, { session });
      } catch (err) {
        console.error("error while deleting the welding geoData")
      }
      // Uncomment below to perform Hard Delete instead of Soft Delete
      try {
        const weldLog = {
          "projectId": ObjectId.createFromHexString(weldJointRecord.projectId.toString()),
          "recordId": weldJointRecord._id,
          "formId": ObjectId.createFromHexString("88ec26d70000000000000000"),
          "assetNumber": weldJointRecord["Weld Joint Number"],
          "formName": "Welding",
          "transactionType": "Delete",
          "transactionStatus": "success",
          "transactionTime": indianTime?.getIndiaDateTimeString() || new Date(),
          "comments": `${weldJointRecord["Weld Joint Number"]} has been Deleted`
        };
        await db.collection("recordLogs").insertOne(weldLog);
      } catch (err) {
        console.log("Error in Weld Ignored" + err)
      }
      const deleteResult = await db.collection("SteelWelding").deleteOne({ _id: ids }, { session });
      if (deleteResult.deletedCount === 0) {
        console.error("Failed to delete from SteelWelding, aborting transaction.");
        await session.abortTransaction();
        responseMessage = { status: 500, message: "Failed to delete from SteelWelding, transaction aborted." };
        return responseMessage;
      }
      await session.commitTransaction();
      responseMessage = { status: 200, message: "Weld Joint Number Deleted Successfully" };
      return responseMessage;
    });

  } catch (error) {
    console.error("Error updating tables:", error);
    if (session.inTransaction()) await session.abortTransaction();
    responseMessage = { status: 500, message: error.message || "Internal Server Error in Weld Joint Changing" };
  }

  return responseMessage;
}

async function clearingGeoDataForDelete(
  mainCollection,
  oldPipeRecord,
  db,
  session,
  streamLine,
  callback
) {
  const assetNetworks = db.collection("assetnetworks");
  const collectionMain = db.collection(mainCollection);

  const q = (id) => ({
    $or: [
      { "properties.recordId": id },
      { "properties.recordId": ObjectId.createFromHexString(id.toString()) }
    ]
  });


  const isDownstream = streamLine.includes("downstreamWeld");

  try {
    const oldPipe = await assetNetworks.findOne(q(oldPipeRecord._id), { session });

    if (oldPipe) {
      const { geometry: pipeGeom } = oldPipe;

      if (pipeGeom.coordinates.length > 1 && oldPipeRecord.upstreamWeld !== null && oldPipeRecord.downstreamWeld !== null) {
        isDownstream ? pipeGeom.coordinates.pop()
          : pipeGeom.coordinates.shift();
        await assetNetworks.updateOne(
          { _id: oldPipe._id },
          { $set: { "geometry.coordinates": pipeGeom.coordinates } },
          { session }
        );
        await collectionMain.updateOne(
          { _id: oldPipeRecord._id },
          { $set: { "geoData.geometry.coordinates": pipeGeom.coordinates } },
          { session }
        );
      } else if (oldPipeRecord.upstreamWeld === null || oldPipeRecord.downstreamWeld === null) {
        await assetNetworks.deleteOne(
          { _id: oldPipe._id },
          { session }
        );
        await collectionMain.updateOne(
          { _id: oldPipeRecord._id },
          { $set: { "geoData": null } },
          { session }
        );
      } else {
        return callback({ Status: 400, message: `${streamLine} for ${oldPipeRecord.formName} not contains proper coordinates` });
      }
    } else {
      return callback({ Status: 400, message: `${streamLine} not Found` });
    }
    return callback({ Status: 200 });

  } catch (err) {
    console.error("Geo update error:", err.message);
    return callback({ Status: 400, message: err.message });
  }
}



async function findUniqueIdInTables(uniqueId, collectionName, objectType, callback) {
  // let collect = [];
  // let collections = await db.collection('AssetsForm').find({ objectType: objectType }, { projection: { name: 1, objectType: 1 } }).toArray();

  // collections.forEach((map) => {
  //   const tableName = map.objectType + map.name.replace(/[^a-zA-Z0-9]/g, '');
  //   collect.push(tableName);
  // });
  let foundInTable = collectionName;
  let uniqueData = await db.collection(collectionName).findOne({ uniqueId: uniqueId });

  try {
    // for (const collectionName of collect) {
    //   const collection = db.collection(collectionName);
    //   const result = await collection.findOne({ uniqueId: uniqueId });

    //   if (result) {
    //     uniqueData = result;
    //     foundInTable = collectionName;
    //     break;
    //   }
    // }

    if (foundInTable) {
      callback({ message: `Unique ID found in ${foundInTable}`, Status: 200, table: foundInTable, data: uniqueData });
    } else {
      callback({ message: 'Unique ID not found in any table', Status: 400 });
    }
  } catch (error) {
    callback({ message: `Error searching for unique ID: ${error.message}`, Status: 400 });
  }
}

async function ConsumedLength(storesTable, data, property, collectionName, formId, callback) {
  try {
    let storeTableRecord;
    try {
      storeTableRecord = await db.collection(storesTable).findOne(property);
      if (!storeTableRecord) {
        return callback({ message: `No record found in ${storesTable} with the specified property: ${JSON.stringify(property)}`, Status: 400 });
      }
    } catch (error) {
      return callback({ message: `Error finding record in ${storesTable}: ${error.message}`, Status: 400 });
    }
    let consumedLength = storeTableRecord["Consumed Length"];

    let totalLength = storeTableRecord["Pipe Length"];

    if (isNaN(parseFloat(data["Consumed Length (m)"])))
      data["Consumed Length (m)"] = "0";
    else
      data["Consumed Length (m)"] = data["Consumed Length (m)"].toString();

    let newConsumedLength = parseFloat(data["Consumed Length (m)"]);

    newConsumedLength = consumedLength + newConsumedLength;

    let remainingLength = totalLength - newConsumedLength;
    let status;
    // storeTableRecord["Consumed Length"] = newConsumedLength
    if (remainingLength > 0) {
      status = "Partially Consumed";
    } else if (remainingLength < 0) {
      let exceedLength = totalLength - consumedLength;
      return callback({ "status": 400, "message": `Limit Exceeded. The total length should not exceed : ${exceedLength}` });
    } else {
      status = "Consumed";
    }

    let update = {
      "Consumed Length": newConsumedLength,
      "lastConsumedDate": new Date().toISOString(),
      "Status": status
    }
    // let remainingLength = parseInt(storeTableRecord['Consumed Length']) + parseInt(storeTableRecord['Consumed Length (m)']);
    // let acualLength = parseInt(storeTableRecord['Pipe Length']) - parseInt(remainingLength)
    // let Status = (acualLength === 0 || acualLength < 0) ? "Consumed" : "Partially Consumed";
    // storeTableRecord['Consumed Length (m)'] = parseInt(storeTableRecord['Consumed Length (m)'])
    // let update = {
    //   "Consumed Length": parseInt(storeTableRecord['Consumed Length']) + parseInt(storeTableRecord['Consumed Length (m)']),
    //   "lastConsumedDate": new Date().toISOString(),
    //   "Status": Status
    // }
    const bulkOperations = [
      {
        updateOne: {
          filter: property,
          update: { $set: update }
        }
      }
    ];

    try {
      if (bulkOperations.length > 0) {
        const updateResult = await db.collection(storesTable).bulkWrite(bulkOperations);
        console.log('Bulk update result:', updateResult);
      }
    } catch (error) {
      return callback({ message: `Error during bulk update in ${storesTable}: ${error.message}`, Status: 400 });
    }

    let formData;
    try {
      formData = await db.collection('AssetsForm').findOne({ _id: ObjectId.createFromHexString(formId) }, { projection: { displayField: 1 } });
      if (!formData) {
        return callback({ message: `No form data found in AssetsForm with form ID: ${formId}`, Status: 400 });
      }
    } catch (error) {
      return callback({ message: `Error retrieving form data from AssetsForm: ${error.message}`, Status: 400 });
    }
    let displayField = formData.displayField.map(field => {
      let displayObj = {};
      displayObj[field.label] = data[field.id] || "";
      return displayObj;
    });
    data['displayName'] = displayField;

    data['projectName'] = data.projectName;
    data['projectId'] = ObjectId.createFromHexString(data['projectId']);
    data['formId'] = ObjectId.createFromHexString(data['formId']);

    const mergedData = Assets.mergeDataWithDefaults(data, Assets[collectionName]);
    let insertResult;
    try {
      insertResult = await db.collection(collectionName).insertOne(mergedData);
    } catch (error) {
      return callback({ message: `Error during insertion into ${collectionName}: ${error.message}`, Status: 400 });
    }

    if (insertResult.acknowledged) {
      try {
        await db.collection(collectionName).updateOne({ _id: insertResult.insertedId }, { $set: { recordId: insertResult.insertedId.toString() } });
        console.log("xcxcxc")
        return callback({
          message: 'Asset Created successfully', Status: 200, recordId: insertResult.insertedId, projectName: data.projectName,
          projectId: data.projectId, data: insertResult
        });
      } catch (error) {
        return callback({ message: `Error during update of recordId in ${collectionName}: ${error.message}`, Status: 400 });
      }
    }
  } catch (error) {
    callback({ message: `Unexpected error: ${error.message}`, Status: 404 });
  }


}




function generateUniqueId(assetId, digitCount = 8) {
  const currentTime = Date.now().toString();
  const suffix = currentTime.slice(-digitCount).padStart(digitCount, '0');
  const uniqueId = `${assetId}-${suffix}`;
  return uniqueId;
}

function isValidBase64(str) {
  const base64Regex = /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/;
  return base64Regex.test(str);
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




async function AssetFormCreation(req, formId, callback) {
  try {
    let updateForm = req.data;
    const skeleton = updateForm.FormSkeleton = JSON.parse(updateForm.FormSkeleton);
    const widgetsToBeAdded = JSON.parse(updateForm.formSkeletonLevelChanges);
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
    delete updateForm.isWholeSkeleton;
    delete updateForm.isCreateNewForm;

    let form = await db.collection("AssetsForm").updateOne(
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
        versionManage.isCopy = true;
        createForm(updateForm, skeleton, formId, versionManage, function (res) {
          if (res.status === 200) {
            return callback({ status: 200, message: `${req.data.formType.charAt(0).toUpperCase()}${req.data.formType.slice(1)} Created successfully` });
          } else {
            return callback(res);  // Error in form creation
          }
        });
      } else {
        // If just updating the form version        
        versionManage.isUpdate = true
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
    console.log("AssetFormCreation error: " + err);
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

async function incrementFormVersion(formId, versionManage, callback) {
  try {
    let form = await db.collection("AssetsForm").findOne({ _id: ObjectId.createFromHexString(formId) });
    if (form) {
      form.version = parseInt(form.version) + 1;
      await db.collection("AssetsForm").updateOne(
        { _id: ObjectId.createFromHexString(formId) },
        { $set: { version: form.version } }
      );
      await versionManagementFunc(formId, versionManage, callback);
    }
    callback({ status: 200, message: "Form version incremented successfully" });
  } catch (err) {
    callback({ status: 500, message: "Error incrementing form version" });
  }
}

async function versionManagementFunc(formId, versionManage, callback) {
  try {
    let versionRecords = await db.collection("versionManagement").find({ formId: ObjectId.createFromHexString(formId) }).toArray();
    let version = versionRecords.length + 1;
    let newVersion = {
      formId: ObjectId.createFromHexString(formId),
      version: version,
      ...versionManage
    };
    await db.collection("versionManagement").insertOne(newVersion);
    await assetLogForForm(formId, `Form modified with version ${version}`, callback);
    callback({ status: 200, message: `Version ${version} added to version management` });
  } catch (err) {
    callback({ status: 500, message: "Error managing form version" });
  }
}

async function createForm(formdbValue, skeleton, formId, versionManage, callback) {
  try {
    const formSkeletonLevelChanges = formdbValue.formSkeletonLevelChanges;

    let existingForm = await db.collection("AssetsForm").find({
      name: formdbValue.name,
      isVisible: true
    }).toArray();

    if (existingForm && existingForm.length > 0) {
      return callback({ message: "Forms already exist", status: 208 });
    }

    const mergedResult = mergeDataWithSchemaCreateForm(formdbValue, Assets.AssetForm);
    try {
      const counts = await db.collection("AssetsForm").countDocuments();
      mergedResult['Position'] = counts + 1;
      try {
        if (typeof mergedResult['name'] !== 'string') {
          mergedResult['name'] = String(mergedResult['name']);
        }
      } catch (err) { }
    } catch (err) { }
    const result = await db.collection("AssetsForm").insertOne(mergedResult);
    console.log(result.insertedId.toString());
    await addFields(result.insertedId.toString(), skeleton, callback);

    versionManage.formId = result.insertedId;
    versionManage.version = 1;
    await db.collection("versionManagement").insertOne(versionManage);

    callback({ status: 200, message: `${formdbValue.formType} created successfully` });
  } catch (err) {
    callback({ status: 500, message: "Error creating form" });
  }
}


async function assetLogForForm(formId, message) {
  // Implement asset logging logic
}


async function AssetFormCreate(data, callback) {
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
    delete formdbValue.lastModifiedDate



    // Clean up unwanted properties
    delete formdbValue['basicLevelChanges'];
    delete formdbValue['formSkeletonLevelChanges'];
    delete formdbValue['derivedFieldVersion'];
    delete formdbValue['FormSkeleton'];
    formdbValue['createdTime'] = new Date();
    formdbValue['objectType'] = formdbValue['objectType'] || "Steel";

    // Query to check if the form already exists
    const existingForms = await db.collection('AssetsForm').find({
      $or: [{ name: formdbValue.name }, { name: formdbValue.name.toLowerCase() }, { name: formdbValue.name.toUpperCase() }],
      isVisible: true
    }).toArray();

    // Check if form already exists
    if (existingForms && existingForms.length > 0) {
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
    const mergedResult = mergeDataWithSchema(formdbValue, Assets.AssetForm);
    try {
      const counts = await db.collection("AssetsForm").countDocuments();
      mergedResult['Position'] = counts + 1;
      try {
        if (typeof mergedResult['name'] !== 'string') {
          mergedResult['name'] = String(mergedResult['name']);
        }
      } catch (err) { }
      mergedResult['webPosition'] = counts + 1;
    } catch (err) { }
    const insertResult = await db.collection('AssetsForm').insertOne(mergedResult);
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
    await db.collection('versionManagement').insertOne(data);

    // Log asset for form creation
    await assetLogForForm(formdbValue, data.formType + " Created");

    // Callback success
    await AssetFormCollection();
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
    if (inputData.hasOwnProperty(key)) {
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


async function AssetFormCollection() {
  try {
    const sourceCollection = db.collection('AssetsForm');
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

async function DuplicateCheck(collection, props) {
  const existingCoil = await db.collection(collection).findOne(props);
  return existingCoil ? true : false;
}


module.exports = {
  AssetCreation: AssetCreation,
  AssetFormCreation: AssetFormCreation,
  AssetFormCreate: AssetFormCreate,
  uploadImageToAzure: uploadImageToAzure,
  SteelWeldingStream: SteelWeldingStream,
  SteelWeldingStreamEdit: SteelWeldingStreamEdit,
  updateMultipleTablesDelete: updateMultipleTablesDelete,
  SteelWeldingEditQualityUser: SteelWeldingEditQualityUser
}

// function parseCoordinates(dataKey) {
//   const coords = dataKey ? dataKey.split(";") : [];
//   return coords.map(coord => {
//     const [lat, long] = coord.split(",").map(Number);
//     return (isNaN(lat) || isNaN(long)) ? null : [long, lat]; // [longitude, latitude]
//   }).filter(Boolean); // Only keep valid coordinates
// }

// // Main handler
// case commonFunc.mdpeForms.PipeMDPE.formId: {
//   const property = {
//     "Coil Number/Batch Number": data['Coil Number/Batch Number'],
//     projectId: ObjectId.createFromHexString(data.projectId)
//   };

//   await ConsumedLength("MDPECoilStores", data, property, collectionName, commonFunc.mdpeForms.PipeMDPE.formId, async function (response) {
//     if (response.Status !== 200) return callback(response);

//     const coordinates = {
//       date: new Date().toISOString(),
//       properties: {
//         icon: "Pipe",
//         formName: "Pipe",
//         recordId: response.recordId,
//         projectName: response.projectName,
//         projectId: response.projectId,
//         geoTagType: data.geoTagType || undefined
//       },
//       geometry: {
//         coordinates: [],
//         type: "LineString"
//       },
//       type: "Feature",
//     };

//     // Handle coordinates based on geoTagType
//     const addCoordinates = (coordKey) => {
//       const coords = parseCoordinates(data[coordKey]);
//       coordinates.geometry.coordinates.push(...coords);
//     };

//     if (data.geoTagType === "Offset") {
//       // Handle start, intermediate, and end coordinates for Offset case
//       addCoordinates("Id_4796334705"); // start
//       addCoordinates("Id_2701322898"); // intermediate
//       addCoordinates("Id_7417857381"); // end
//     } else {
//       // Handle regular case with start, intermediate, and end coordinates
//       addCoordinates("Location_1919882321"); // start
//       addCoordinates("Intermediate Coordinate"); // intermediate
//       addCoordinates("Location_2756574979"); // end
//     }

//     // Proceed if valid coordinates exist
//     if (coordinates.geometry.coordinates.length > 0) {
//       try {
//         const insertResult = await db.collection("assetnetworks").insertOne(coordinates);
//         if (insertResult.acknowledged) {
//           try {
//             await db.collection(collectionName).updateOne(
//               { _id: insertResult.insertedId },
//               { $set: { recordId: insertResult.insertedId.toString() } }
//             );
//             return callback({ message: 'Asset Created successfully', Status: 200, recordId: insertResult.insertedId, data: insertResult });
//           } catch (error) {
//             return callback({ message: `Error during update of recordId in ${collectionName}: ${error.message}`, Status: 400 });
//           }
//         }
//       } catch (error) {
//         return callback({ message: `Error during insertion into assetNetworks: ${error.message}`, Status: 400 });
//       }
//     } else {
//       return callback({ message: "Coordinates are missing or invalid", Status: 400 });
//     }
//   });
//   break;
// }