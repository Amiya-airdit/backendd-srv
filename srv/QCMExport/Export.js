const { connectToDB } = require("../Env/envFiles.js");
const { ObjectId } = require("bson");
const fs = require('fs');
const path = require('path');
const async = require('async');
const constants = require('../PdfDownload/Common/constants.js');
const mail = require('../Email/Email');
const { BlobServiceClient, StorageSharedKeyCredential, generateBlobSASQueryParameters, BlobSASPermissions } = require('@azure/storage-blob');
const connectionString = "DefaultEndpointsProtocol=https;AccountName=agpcgpdevqa;AccountKey=QJlMO+so0Wm4Dbgt8L4UWFEfMNS4ZBA/zaAQ76S9IT+08VTppAaBYgiQfvBNNxffyy245TgA4+p7+AStyxcpeQ==;EndpointSuffix=core.windows.net";
const fetchAssets = require("../PdfDownload/CommonFunction/commonPdfFunction");
const commonFunc = require('../ExcelDownload/MainFiles/form'); const { db } = require("../ExcelDownload/Mongoose/steelcap.js");
const { get } = require("http");
// const commonFunc = require("../ExcelDownload/commonFunction/commonPdfFunction.js");
let errorMsg = { "message": "Something went wrong.Please try again.", "status": 500 };
async function exportData(req, callback) {
    const db = await connectToDB();
    // let isScheduler = false;
    const { exportType, projectType, formId ,isScheduler} = req.data;
    const body = req.data;
    const params = { exportType, projectType };

    fetchPreviousExportedData(db, function (latestDataExport) {
        fetchProject(db, body, isScheduler, params, function (projects) {
            if (projects?.status == 404) {
                callback(projects);
            } else if (projects.length) {
                if (params.exportType == "projects") {
                    exportProjectFiles(db, projects, isScheduler, latestDataExport, body, function (resp) {
                        callback(resp);
                    });
                } else if (params.exportType == "forms") {
                    exportFormFiles(db, projects, formId, latestDataExport, isScheduler, body, function (resp) {
                        callback(resp);
                    });
                } else {
                    callback({ status: 400, message: "Bad Request" });
                }
            } else {
                callback({ status: 404, message: "No Project Found" });
            }
        })
    })
}

// async function uploadToAzureBlob(filePath, fileName, type) {
//     const record = await client.db("AGPTRIAL").collection('AzureKey').find().toArray();
//     const accountName = record[0].accountName;
//     const accountKey = record[0].accountKey;

//     const blobServiceClient = BlobServiceClient.fromConnectionString(connectionString);
//     const containerName = 'qam-files';
//     let directoryPath = 'QCMExport';

//     try {
//         if (type && Array.isArray(type) && type[0]) {
//             directoryPath = `QCMExport/${type[0].toString()}`;
//         } else if (typeof type === 'string') {
//             directoryPath = `QCMExport/${type}`;
//         }
//     } catch (err) {
//         console.error('Error determining directoryPath:', err);
//         directoryPath = 'QCMExport';
//     }

//     const blobName = `${directoryPath}/${fileName}`;

//     const containerClient = blobServiceClient.getContainerClient(containerName);
//     await containerClient.createIfNotExists();
//     const blockBlobClient = containerClient.getBlockBlobClient(blobName);
//     const data = fs.readFileSync(filePath);

//     await blockBlobClient.uploadData(data, {
//         blobHTTPHeaders: {
//             blobContentType: 'application/pdf',
//             blobContentDisposition: `attachment; filename="${fileName}"`,
//         },
//     });

//     // Generate SAS token with download permission
//     const sharedKeyCredential = new StorageSharedKeyCredential(accountName, accountKey);
//     const sasToken = generateBlobSASQueryParameters({
//         containerName,
//         blobName,
//         permissions: BlobSASPermissions.parse("r"), // Read permission
//         expiresOn: new Date(new Date().valueOf() + 5 * 60 * 1000) // 5 minutes expiration
//     }, sharedKeyCredential).toString();

//     // Construct the URL with SAS token
//     const downloadUrl = `${blockBlobClient.url}?${sasToken}`;

//     console.log(`${fileName} uploaded to Azure Blob Storage successfully.`);
//     console.log(`File can be downloaded directly from: ${downloadUrl}`);

//     return downloadUrl; // Return the download URL
// }

// async function exportProjectFiles(db, projects, isScheduler, latestDataExport, body, callback) {
//     let mailProjectsArr = [];
//     let userInfo = null;
//     let currentDate = new Date();
//     try {
//         async.forEachSeries(projects, function (project, nextProject) {
//             const dataArray = [];
//             const userType = body.userType || 0;
//             const forms = project.equipmentType[0] === 'Steel' ? steelForms : mdpeForms;

//             fetchUserDataByTypeId(db, userType, function (userData) {
//                 userInfo = userData;

//                 try {
//                     async.forEachSeries(forms, function (form, nextForm) {
//                         fetchFormSkeleton(db, form.formId, function (skeleton) {
//                             if (!skeleton) return nextForm();

//                             fetchDeletedObjectsForGIS(db, project, form.formId, body, isScheduler, latestDataExport, function (deletedObjects) {
//                                 async.forEachSeries(deletedObjects || [], function (object, nextObject) {
//                                     const objectData = object;
//                                     const matchedForm = forms.find(f => f.formId.toString() == objectData.formId.toString());
//                                     if (matchedForm) {
//                                         dataArray.push({
//                                             type: 'Feature',
//                                             name: matchedForm.formName,
//                                             properties: {
//                                                 _id: objectData.recordId,
//                                                 deleted: true,
//                                                 projectDetails: project
//                                             },
//                                             geometry: null
//                                         });
//                                     }
//                                     nextObject();
//                                 }, function () {
//                                     fetchFormRecords(db, form, project, latestDataExport, isScheduler, body, function (formRecords = []) {
//                                         async.forEachSeries(formRecords, function (record, nextRecord) {
//                                             record = JSON.parse(JSON.stringify(record));
//                                             if (form.formId === commonFunc.forms.Bend.formId && (!record.upstreamWeld || !record.downstreamWeld)) {
//                                                 return nextRecord();
//                                             }


//                                             prepareFeatureRecord(record, form, project, skeleton, db, function (arrayRecord) {
//                                                 if (arrayRecord.exportError) {
//                                                     handleProjectError(body, project, isScheduler, latestDataExport, currentDate, arrayRecord.exportError, userInfo, mailProjectsArr, nextProject);
//                                                 } else if (form.formId === commonFunc.forms.Crossings.formId) {
//                                                     const weldJointNumbers = record[commonFunc.crossingTestWidgetIds.weldJointNumber];
//                                                     if (!weldJointNumbers) {
//                                                         dataArray.push(arrayRecord);
//                                                         return nextRecord();
//                                                     }
//                                                     weldDataByJointNumber(db, weldJointNumbers, project, function (assetRecords = []) {
//                                                         async.forEachSeries(assetRecords, function (weldRecord, nextAssetRecord) {
//                                                             console.log(weldRecord.formId?.toString());
//                                                             if (!weldRecord.formId?.toString()) {
//                                                                 console.log(weldRecord);
//                                                             }

//                                                             fetchFormSkeleton(db, weldRecord.formId?.toString(), function (weldSkeleton) {
//                                                                 const formDef = getFormDefinitionById(weldRecord.formId);
//                                                                 if (!weldSkeleton || !formDef) return nextAssetRecord();

//                                                                 prepareFeatureRecord(JSON.parse(JSON.stringify(weldRecord)), formDef, project, weldSkeleton, db, function (preparedAssetRecord) {
//                                                                     if (preparedAssetRecord.exportError) {
//                                                                         handleProjectError(body, project, isScheduler, latestDataExport, currentDate, preparedAssetRecord.exportError, userInfo, mailProjectsArr, nextProject);
//                                                                     } else {
//                                                                         dataArray.push(preparedAssetRecord);
//                                                                         nextAssetRecord();
//                                                                     }
//                                                                 });
//                                                             });
//                                                         }, function () {
//                                                             dataArray.push(arrayRecord);
//                                                             nextRecord();
//                                                         });
//                                                     });
//                                                 } else {
//                                                     dataArray.push(arrayRecord);
//                                                     nextRecord();
//                                                 }
//                                             });
//                                         }, function () {
//                                             nextForm();
//                                         });
//                                     });
//                                 });
//                             });
//                         });
//                     }, async function () {
//                         await writeFeatureFileAndSendMail(dataArray, project, body, isScheduler, latestDataExport, currentDate, userInfo, mailProjectsArr, nextProject);
//                     });
//                 } catch (error) {
//                     console.log("err" + error);
//                     handleProjectError(body, project, isScheduler, latestDataExport, currentDate, error.message, userInfo, mailProjectsArr, nextProject);
//                 }
//             });
//         }, async function () {
//             try {
//                 await projectsExportMail(userInfo, mailProjectsArr, function () {
//                     console.log("Mail sent successfully for all projects.");
//                 });
//                 console.log("All project exports completed.");
//                 if (isScheduler) saveCurrentExportedDate(db, latestDataExport, currentDate);
//                 callback({ status: 200, message: "Data exported successfully" });

//             } catch (err) {
//                 console.log("err", err);

//             }
//         });
//     } catch (err) {
//         console.log("err", err);
//     }


// }

async function uploadToAzureBlob(filePath, fileName, type, isScheduler) {
    try {
        const record = await client.db("AGPTRIAL").collection('AzureKey').find().toArray();
        const accountName = record[0].accountName;
        const accountKey = record[0].accountKey;

        const sharedKeyCredential = new StorageSharedKeyCredential(accountName, accountKey);
        const blobServiceClient = BlobServiceClient.fromConnectionString(connectionString);

        const containerName = 'qam-files';
        const containerClient = blobServiceClient.getContainerClient(containerName);
        await containerClient.createIfNotExists();
        const baseFolder = isScheduler ? 'QCMExport/QCM_Scheduler' : 'QCMExport/QCM_Manual';
        let directoryPath = baseFolder;

        if (type) {
            const typeStr = Array.isArray(type) ? type[0]?.toString() : type.toString();
            if (typeStr) {
                directoryPath = `${baseFolder}/${typeStr}`;
            }
        }


        // Clean fileName to avoid special chars
        fileName = fileName.replace(/[^\w.-]/g, "_");

        const blobName = `${directoryPath}/${fileName}`;
        const blockBlobClient = containerClient.getBlockBlobClient(blobName);

        // Use streaming instead of sync read
        const stream = fs.createReadStream(filePath);

        await blockBlobClient.uploadStream(stream, undefined, undefined, {
            blobHTTPHeaders: {
                blobContentType: 'application/pdf',
                blobContentDisposition: `attachment; filename="${fileName}"`,
            },
        });

        // Generate SAS token
        const sasToken = generateBlobSASQueryParameters({
            containerName,
            blobName,
            permissions: BlobSASPermissions.parse("r"),
            expiresOn: new Date(Date.now() + 5 * 60 * 1000),
        }, sharedKeyCredential).toString();

        const downloadUrl = `${blockBlobClient.url}?${sasToken}`;
        console.log(`${fileName} uploaded to Azure Blob Storage successfully.`);
        console.log(`Download URL: ${downloadUrl}`);

        return downloadUrl;

    } catch (err) {
        console.error("Azure upload failed:", err.message);
        return null;
    }
}

function exportProjectFiles(db, projects, isScheduler, latestDataExport, body, callback) {
    (async () => {
        let mailProjectsArr = [];
        let userInfo = null;
        const currentDate = new Date();

        try {
            for (const project of projects) {
                const dataArray = [];
                const userType = body.userType || 0;
                const forms = project.equipmentType[0] === 'Steel' ? steelForms : mdpeForms;

                userInfo = await new Promise(res => fetchUserDataByTypeId(db, userType, res));

                for (const form of forms) {
                    const skeleton = await new Promise(res => fetchFormSkeleton(db, form.formId, res));
                    if (!skeleton) continue;

                    const [deletedObjects = [], formRecords = []] = await Promise.all([
                        new Promise(res => fetchDeletedObjectsForGIS(db, project, form.formId, body, isScheduler, latestDataExport, res)),
                        new Promise(res => fetchFormRecords(db, form, project, latestDataExport, isScheduler, body, res))
                    ]);

                    for (const obj of deletedObjects) {
                        const matched = forms.find(f => f.formId.toString() === obj.formId.toString());
                        if (matched) {
                            dataArray.push({
                                type: 'Feature',
                                name: matched.formName,
                                properties: { _id: obj.recordId, deleted: true, projectDetails: project },
                                geometry: null
                            });
                        }
                    }

                    for (const record of formRecords) {
                        const rec = JSON.parse(JSON.stringify(record));
                        if (form.formId === commonFunc.forms.Bend.formId && (!rec.upstreamWeld || !rec.downstreamWeld)) {
                            continue;
                        }

                        const arrayRecord = await new Promise(res => prepareFeatureRecord(rec, form, project, skeleton, db, res));
                        if (arrayRecord.exportError) {
                            await new Promise(res => handleProjectError(body, project, isScheduler, latestDataExport, currentDate, arrayRecord.exportError, userInfo, mailProjectsArr, res));
                            continue;
                        }

                        if (form.formId == commonFunc.forms.Crossings.formId) {
                            const weldJointNumbers = rec[commonFunc.crossingTestWidgetIds.weldJointNumber] || [];
                            if (weldJointNumbers.length) {
                                const assetRecords = await new Promise(res => weldDataByJointNumber(db, weldJointNumbers, project, res));
                                for (const weld of assetRecords) {
                                    const weldSkeleton = await new Promise(res => fetchFormSkeleton(db, weld.formId.toString(), res));
                                    const formDef = getFormDefinitionById(weld.formId);
                                    if (!weldSkeleton || !formDef) continue;

                                    const preparedAsset = await new Promise(res => prepareFeatureRecord(JSON.parse(JSON.stringify(weld)), formDef, project, weldSkeleton, db, res));
                                    if (preparedAsset.exportError) {
                                        await new Promise(res => handleProjectError(body, project, isScheduler, latestDataExport, currentDate, preparedAsset.exportError, userInfo, mailProjectsArr, res));
                                    } else {
                                        dataArray.push(preparedAsset);
                                    }
                                }
                            } else {
                                dataArray.push(arrayRecord);
                            }
                        } else {
                            dataArray.push(arrayRecord);
                        }
                    }
                }

                await new Promise(res => writeFeatureFileAndSendMail(dataArray, project, body, isScheduler, latestDataExport, currentDate, userInfo, mailProjectsArr, res));
            }

            await new Promise(res => projectsExportMail(userInfo, mailProjectsArr, res));

            if (isScheduler) {
                await new Promise(res => saveCurrentExportedDate(db, latestDataExport, currentDate, res));
            }
            callback({ status: 200, message: 'Data export to GIS has Started' });
        } catch (err) {
            console.error('Export error:', err);
            callback({ status: 500, message: 'Export failed', error: err.message });
        }
    })();
}


async function exportFormFiles(db, projects, formId, latestDataExport, isScheduler, body, callback) {
    try {
        const steelProjects = projects.filter(p => p.equipmentType[0] === "Steel");
        const mdpeProjects = projects.filter(p => p.equipmentType[0] === "MDPE");
        let userInfo = await new Promise(res => fetchUserDataByTypeId(db, body?.userType || 0, res));
        const mailProjectsArr = []

        async function processForms(formList, projectList, typeLabel) {
            for (const form of formList) {
                if (formId && Array.isArray(formId) && !formId.includes(form.formId)) continue
                const skeleton = await new Promise(resolve =>
                    fetchFormSkeleton(db, form.formId, resolve)
                );
                if (!skeleton) continue;
                const formArray = [];
                await Promise.all(projectList.map(project =>
                    new Promise(resolveProject => {
                        fetchFormRecords(db, form, project, latestDataExport, isScheduler, body, (async (formRecords) => {
                            // 
                            // let mailProjectsArr = [];

                            await generateFinalContentForForms(body, project, isScheduler, latestDataExport, mailProjectsArr, form, formRecords.length ? 'Success' : 'Failed', callback);
                            if (formRecords && formRecords.length) {
                                async.eachSeries(formRecords, (record, nextRecord) => {
                                    prepareFeatureRecord(
                                        JSON.parse(JSON.stringify(record)),
                                        form,
                                        project,
                                        skeleton,
                                        db,
                                        arrayRecord => {
                                            formArray.push(arrayRecord);
                                            nextRecord();
                                        }
                                    );
                                }, () => resolveProject());
                            } else {
                                resolveProject();
                            }
                        }));
                    })
                ));

                const featureData = {
                    type: "FeatureCollection",
                    features: formArray
                };

                if (formArray.length > 0) {
                    const namingFile = `${form.formName}-${Date.now()}.json`;
                    const filename = path.join(__dirname, namingFile);
                    fs.writeFileSync(filename, JSON.stringify(featureData));
                    await uploadToAzureFile(filename, namingFile, isScheduler);
                    console.log(`${typeLabel} file generated for form:`, form.formName);
                } else {
                    console.log("NO DATA AVAILABLE FOR FORM:", form.formName);
                }
            }
        }

        // Process Steel & MDPE forms
        await processForms(steelForms, steelProjects, "Steel");
        await processForms(mdpeForms, mdpeProjects, "MDPE");
        await new Promise(res => projectsExportMailForms(userInfo, mailProjectsArr, res));

        console.log("All files exported successfully.");
        return callback({ status: 200, message: "Data export completed successfully." });

    } catch (err) {
        console.error("Export failed:", err);
        return callback({ status: 500, message: "Error during export", error: err });
    }
}


async function generateFinalContentForForms(body, project, isScheduler, latestDataExport, mailProjectsArr, form, message, callback) {
    let currentDate = getIndiaDateTimeString();
    prepareProjectsMailObjForForms(body, project, isScheduler, latestDataExport, currentDate, message, message == 'Success' ? '' : "No Data For Selected Period", form, function (projectObj) {
        mailProjectsArr.push(projectObj);
        callback();
    });
}

function prepareProjectsMailObjForForms(body, project, isScheduler, latestDataExport, currentDate, status, remarks, form, callback) {
    try {
        let projectObj = {}
        getMailDates(body, project, isScheduler, latestDataExport, currentDate, function (dateResp) {
            projectObj["name"] = project?.name
            projectObj["projectType"] = project?.equipmentType?.toString()
            projectObj["formType"] = form?.formName?.toString()
            projectObj["fromDate"] = dateResp?.fromDate
            projectObj["toDate"] = dateResp?.toDate
            projectObj["isScheduler"] = isScheduler ? 'Scheduler' : 'Manual'
            projectObj["exportDate"] = dateResp?.currentExportDate
            projectObj["status"] = status
            projectObj["remarks"] = remarks
            callback(projectObj)
        })
    }
    catch (e) {
        console.error(e + "prepareProjectsMailObj");
    }

}

function getIndiaDateTimeString() {
    const now = new Date();

    // Convert to IST (UTC+5:30)
    const indiaTime = new Date(now.toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));

    const pad = (n) => n.toString().padStart(2, "0");

    const day = pad(indiaTime.getDate());
    const month = pad(indiaTime.getMonth() + 1);
    const year = indiaTime.getFullYear();
    const hours = pad(indiaTime.getHours());
    const minutes = pad(indiaTime.getMinutes());
    const seconds = pad(indiaTime.getSeconds());

    return `${day}-${month}-${year} ${hours}:${minutes}:${seconds}`;
}



async function uploadToAzureFile(filename, namingFile, isScheduler) {
    try {
        const downloadurl = await uploadToAzureBlob(filename, namingFile, "Forms", isScheduler);
        if (!downloadurl) {
            return callback({ message: "Failed to Upload in Azure", status: 500 });
        }

        fs.unlink(filename, async (unlinkErr) => {
            if (unlinkErr) {
                console.error('Error deleting file:', unlinkErr);
            } else {
                console.log('File deleted successfully from local storage');
            }

        });
    } catch (err) {
        console.error('Error uploading to Azure in Lof zfunction:', err);
    }
}


async function saveCurrentExportedDate(db, latestDataExport, currentDate) {
    try {
        if (latestDataExport) {
            await db.collection("dataexporttracks").updateOne({ _id: latestDataExport._id }, { $set: { lastExportedDate: new Date() } });
        } else {
            await db.collection("dataexporttracks").insertOne({ lastExportedDate: new Date() });
        }

    } catch (err) {
        console.log("err", err);
    }
}


async function projectsExportMail(userData, projectsData, callback) {
    try {
        commonFunc.mailBodyCustomCreate(userData[0].username, projectsData, async function (message) {
            await mail.sendautomailforExport(userData[0].email, message, "Automatic Reply: GIS File Export Details");
            callback();
        })
    } catch (e) {
        console.error(e + "projectsExportMail");

    }

}

async function projectsExportMailForms(userData, projectsData, callback) {
    try {
        commonFunc.mailBodyCustomCreateForms(userData[0].username, projectsData, async function (message) {
            await mail.sendautomailforExport(userData[0].email, message, "Automatic Reply: GIS File Export Details");
            callback();
        })
    } catch (e) {
        console.error(e + "projectsExportMailForms");

    }

}

function handleProjectError(body, project, isScheduler, latestDataExport, currentDate, error, userInfo, mailProjectsArr, nextProject) {
    try {
        prepareProjectsMailObj(body, project, isScheduler, latestDataExport, currentDate, "Failed", error, function (projectObj) {
            mailProjectsArr.push(projectObj);
            projectErrorFileMail(userInfo, body, project, isScheduler, latestDataExport, currentDate, error, function () {
                nextProject();
            });
        });
    } catch (e) {
        console.error(e + "handleProjectError");
    }
}
async function projectErrorFileMail(userData, body, project, isScheduler, latestDataExport, currentDate, error, callback) {
    try {
        if (commonFunc.exportMailConfig.errorLogMail) {
            getMailDates(body, project, isScheduler, latestDataExport, currentDate, async function (dateResp) {
                var namingFiles = project.name.replace(/\//g, '').replace(/"/g, '') + "-" + Date.now() + '-' + "Error Report" + ".log";
                const filename = path.join(__dirname, namingFiles);
                // var filename = path.join(__dirname, project.name.replace(/\//g, '').replace(/"/g, '') + "-" + Date.now() + '-' + "Error Report" + ".log");
                var writeStream = fs.createWriteStream(filename);
                writeStream.write("Project Name:" + " " + project.name.replace(/\//g, '').replace(/"/g, '') + '\n\n\n' + 'Error Cause:' + '\n\n' + ((error) ? error.toString() : error.data));
                writeStream.close();

                var filepath = filename;
                // commonFunc.mailBodyFailedExportCreate(userData[0].username, project.name, dateResp.fromDate, dateResp.toDate, isScheduler ? 'Scheduler' : 'Manual', dateResp.currentExportDate, "Failed", project.equipmentType[0], function (message) {
                //   sendautomail(userData[0].email, message, project.shortname ? ('Automatic Reply:' + ' ' + constants.environment + ' ' + project.shortname + ' GIS File Export Failed') : ('Automatic Reply:' + ' ' + constants.environment + ' GIS File Export Failed'));
                // })
                commonFunc.mailTeamsFailedExportCreate(project.name, dateResp.fromDate, dateResp.toDate, isScheduler ? 'Scheduler' : 'Manual', dateResp.currentExportDate, "Failed", project.equipmentType[0], function (message) {
                    mail.sendAutomailwithAttachmentExport(userData[0].email, message, project.shortname ? (project.shortname + ' File Export Error Report') : ("File Export Error Report"), "" + filepath + "", '', async function (callbackResponse) {
                        if (callbackResponse == true) {
                            try {
                                try {
                                    const downloadurl = await uploadToAzureBlob(filename, namingFiles, "Logs",isScheduler);
                                    if (!downloadurl) {
                                        return callback({ message: "Failed to Upload in Azure", status: 500 });
                                    }

                                    fs.unlink(filename, async (unlinkErr) => {
                                        if (unlinkErr) {
                                            console.error('Error deleting file:', unlinkErr);
                                        } else {
                                            console.log('File deleted successfully from local storage');
                                        }

                                    });
                                } catch (err) {
                                    console.error('Error uploading to Azure in Lof zfunction:', err);
                                }
                                // fs.statSync(filepath);
                                // fs.unlink(filepath, function (err) {
                                //     if (err) {
                                //         console.log(err);
                                //     };
                                // });
                            } catch (err) {
                                console.log("err in mail attach", err);
                            }

                        } else {
                            console.log("error sending mail")
                        }
                    });
                })
                callback();
            })

        } else {
            callback();
        }
    } catch (e) { console.error(e + "projectErrorFileMail") }

}


function prepareProjectsMailObj(body, project, isScheduler, latestDataExport, currentDate, status, remarks, callback) {
    try {
        let projectObj = {}
        getMailDates(body, project, isScheduler, latestDataExport, currentDate, function (dateResp) {
            projectObj["name"] = project?.name
            projectObj["projectType"] = project?.equipmentType?.toString()
            projectObj["fromDate"] = dateResp?.fromDate
            projectObj["toDate"] = dateResp?.toDate
            projectObj["isScheduler"] = isScheduler ? 'Scheduler' : 'Manual'
            projectObj["exportDate"] = dateResp?.currentExportDate
            projectObj["status"] = status
            projectObj["remarks"] = remarks
            callback(projectObj)
        })
    }
    catch (e) {
        console.error(e + "prepareProjectsMailObj");
    }

}

function getMailDates(body, project, isScheduler, latestDataExport, currentDate, callback) {
    try {

        if (!isScheduler) {
            var fdate = body.fromDate ? new Date(body.fromDate) : new Date(project.startDate);
            var tdate = body.toDate ? new Date(body.toDate) :  new Date();
        }
        else {
            var fromdate = latestDataExport ? latestDataExport.lastExportedDate : project.startDate;
            var fdate = new Date(fromdate);
            var tdate = new Date();
            fdate.setMinutes(fdate.getMinutes() + fdate.getTimezoneOffset() + (5 * 60 + 30)); 
            console.log(fdate+"Fromdate");            
        }
        var fromDate = fdate.getDate() + "-" + (fdate.getMonth() + 1) + "-" + fdate.getFullYear();
        var toDate = tdate.getDate() + "-" + (tdate.getMonth() + 1) + "-" + tdate.getFullYear();
        var currentExportDate = getIndiaDateTimeString();
        // currentExportDate = currentExportDate.getDate() + "-" + (currentExportDate.getMonth() + 1) + "-" + currentExportDate.getFullYear() + " " + currentExportDate.toTimeString().substring(0, 8);
        let dates = {
            'fromDate': fromDate,
            'toDate': toDate,
            'currentExportDate': currentExportDate
        }
        console.log(dates);
        
        return callback(dates)
    } catch (e) {
        console.log("wefwvre");

        console.error(e + "getMailDates");
    }
}


async function writeFeatureFileAndSendMail(dataArray, project, body, isScheduler, latestDataExport, currentDate, userInfo, mailProjectsArr, nextProject) {
    try {
        if (!dataArray.length) {
            handleProjectError(body, project, isScheduler, latestDataExport, currentDate, "No Data For Selected Period", userInfo, mailProjectsArr, nextProject);
            return;
        }

        const featureData = { type: "FeatureCollection", features: dataArray };
        const namingFile = project.name.replace(/[\/"<>|:*?]/g, '') + "-" + Date.now() + ".json"
        const filename = path.join(__dirname, namingFile);

        await fs.promises.writeFile(filename, JSON.stringify(featureData));
        let downloadurl;
        try {
            downloadurl = await uploadToAzureBlob(filename, namingFile, project?.equipmentType,isScheduler);
        } catch (e) {
            console.log("error in downloadUrl", e);
        }
        if (!downloadurl) {
            return callback({ message: "Failed to Upload in Azure", status: 500 });
        }

        fs.unlink(filename, async (unlinkErr) => {
            if (unlinkErr) {
                console.error('Error deleting file:', unlinkErr);
            } else {
                console.log('File deleted successfully from local storage');
            }

        });

        console.log(`${project.name} file generated.`);

        prepareProjectsMailObj(body, project, isScheduler, latestDataExport, currentDate, "Success", "", function (projectObj) {
            mailProjectsArr.push(projectObj);
            console.log(projectObj);
            nextProject();
        });
    } catch (err) {
        console.log("err in prepareProjectsMailObj", err);
    }

}

function getFormDefinitionById(formId) {
    try {
        const formList = [commonFunc.forms.Welding, commonFunc.forms.Pipe, commonFunc.forms.Elbow, commonFunc.forms.Cap, commonFunc.forms.Tee, commonFunc.forms.Reducer, commonFunc.forms.Bend, commonFunc.forms.valve];
        const found = formList.find(f => f.formId.toString() === formId.toString());
        if (!found) return null;
        return {
            formId: found.formId.toString(),
            formName: formIdToFormName(found.formId)
        };
    } catch (e) {
        console.error(e + "getFormDefinitionById");
    }
}

function formIdToFormName(formId) {
    try {
        switch (formId.toString()) {
            case commonFunc.forms.Welding.formId: return "gd_weld";
            case commonFunc.forms.Pipe.formId: return "gd_main";
            case commonFunc.forms.Elbow.formId: return "gd_elbow";
            case commonFunc.forms.Cap.formId: return "gd_cap";
            case commonFunc.forms.Tee.formId: return "gd_tee";
            case commonFunc.forms.Reducer.formId: return "gd_reducer";
            case commonFunc.forms.Bend.formId: return "tgl_gd_bend";
            case commonFunc.forms.valve.formId: return "gd_valve";
            default: return null;
        }
    } catch (Err) { console.error(Err + "formIdToFormName") }

}

async function fetchUserDataByTypeId(db, typeId, callback) {
    try {
        let userView = await db.collection('userviews').findOne({ type: typeId });
        if (userView.length == 0) {
            callback();
        } else {
            callback([userView]);
        }
    } catch (Err) { console.error(Err + "fetchUserDataByTypeId") }

}

async function fetchPreviousExportedData(db, callback) {
    try {
        const data = await db.collection('dataexporttracks').findOne();
        return callback(data);
    } catch (err) {
        console.error('Error fetching export data:', err);
        return callback(null);
    }
}

async function fetchProject(db, body, isScheduler, params, callback) {
    try {
        let query = { isDeleted: false };

        if (!isScheduler) {
            if (body.selectProjectIds && Array.isArray(body.selectProjectIds)) {
                query._id = {
                    $in: body.selectProjectIds.map(x => ObjectId.createFromHexString(x.projectId))
                };
            } else if (body.projectId) {
                query._id = ObjectId.createFromHexString(body.projectId);
            }
        }


        let taskData = await db.collection('Projects').aggregate([
            { $match: query },
            {
                $project: {
                    _id: 1,
                    name: 1,
                    equipmentType: 1,
                    departmentId: 1,
                    startDate: 1,
                    contractor: { $arrayElemAt: ["$contractorno.name", 0] }
                }
            },
            {
                $lookup: {
                    from: "departments",
                    let: { department_id: "$departmentId" },
                    pipeline: [
                        {
                            $match: {
                                $expr: { $eq: ["$_id", "$$department_id"] }
                            }
                        },
                        {
                            $project: {
                                _id: 0,
                                name: 1
                            }
                        }
                    ],
                    as: "department_data"
                }
            },
            {
                $unwind: {
                    path: "$department_data",
                    preserveNullAndEmptyArrays: true
                }
            }
        ]).toArray();
        if (taskData.length == 0) {
            return callback({ "message": "No Projects Found", "status": 404 });
        }
        return callback(taskData);
    } catch (Err) { console.error(Err + "fetchProject") }

}

async function fetchFormSkeleton(db, formId, callback) {
    try {
        const fielddetails = db.collection('FieldDetails');
        const fields = await fielddetails.find({ formId: ObjectId.createFromHexString(formId) }).toArray();
        if (fields.length === 0) {
            return callback(null);
        }
        callback(fields);
    } catch (err) {
        console.error(err + "fetchFormSkeleton");
    }

}

async function fetchDeletedObjectsForGIS(db, project, formId, body, isScheduler, latestDataExport, callback) {

    try {
        let formIdMatch = { formId };
        try {
            const isValidObjectId = ObjectId.isValid(formId);
            formIdMatch = isValidObjectId
                ? { $or: [{ formId: ObjectId.createFromHexString(formId) }, { formId }] }
                : { formId };
        } catch (Err) {
            console.error(Err + "fetchDeletedObjectsForGIS858");
        }
        let query = {
            projectId: project._id,
            transactionStatus: commonFunc.recordLogsTransactionStatus.success,
            $and: [
                formIdMatch,
                {
                    $or: [
                        { transactionType: commonFunc.recordLogsTransactionType.delete },
                        { transactionType: commonFunc.recordLogsTransactionType.released }
                    ]
                }
            ]
        };

        if (!isScheduler) {
            if (body.fromDate != null && body.toDate != null && body.fromDate != '' && body.toDate != '') {
                query["transactionTime"] = {
                    $gte: new Date(new Date(body.fromDate).setHours(0, 0, 0, 0)).toISOString(),
                    $lte: new Date(new Date(body.toDate).setHours(23, 59, 59, 999)).toISOString(),
                };
            } else {
                query["transactionTime"] = {
                    $gte: new Date(new Date(project.startDate).setHours(0, 0, 0, 0)).toISOString(),
                    $lte: new Date(new Date().setHours(23, 59, 59, 999)).toISOString(),
                };
            }
        } else if (latestDataExport) {
            query["transactionTime"] = { $gt: new Date(new Date(latestDataExport.lastExportedDate).setHours(23, 59, 59, 999)).toISOString() };
        }

        let recordLogs = await db.collection("recordLogs").find(query).toArray();
        callback(recordLogs);
    } catch (e) { console.error(e + "fetchDeletedObjectsForGIS") }

}

function fetchFormRecords(db, form, project, latestDataExport, isScheduler, body, callback) {
    try {

        fetchAssets.fetchAssetCollection(form.formId, async function (collection) {
            if (collection.status === commonFunc.statusCodes.mongoErrorStatusCode) {
                return callback([]);
            }

            const query = {
                projectId: ObjectId.createFromHexString(project._id.toString()),
                isDeleted: false,
                $or: [
                    { [commonFunc.QCStatus.key]: commonFunc.QCStatus.approved },
                    { [commonFunc.QCStatus.key]: commonFunc.QCStatus.revalidated }
                ]
            };

            if (form.type === "asset") {
                query.geoData = { $exists: true, $ne: null };
                if (form.formId === commonFunc.forms.Pipe.formId) {
                    query["geoData.geometry.coordinates"] = { $size: 2 };
                }
            }

            if (!isScheduler) {
                if (body.fromDate && body.toDate && body.fromDate != '' && body.toDate != '') {
                    query.lastUpdatedDate = {
                        $gte: new Date(new Date(body.fromDate).setHours(0, 0, 0, 0)).toISOString(),
                        $lte: new Date(new Date(body.toDate).setHours(23, 59, 59, 999)).toISOString()
                    };
                } else {
                    query.lastUpdatedDate = {
                        $gte: new Date(new Date(project.startDate).setHours(0, 0, 0, 0)).toISOString(),
                        $lte: new Date(new Date().setHours(23, 59, 59, 999)).toISOString()
                    };
                }
            } else if (latestDataExport) {
                query.lastUpdatedDate = {
                    $gt: new Date(new Date(latestDataExport.lastExportedDate).setHours(23, 59, 59, 999)).toISOString()
                };
            }

            const assetData = await db.collection(collection).find(query).toArray();

            if (assetData.length > 0) {
                return callback(assetData);
            } else {
                return callback([]);
            }
        });
    } catch (e) {
        console.log(e + "fetchFormRecords");
    }
}

function prepareFeatureRecord(record, form, project, skeleton, client, callback) {
    try {
        let geoData = record.geoData;
        delete record.geoData
        let arrayRecord = {
            "type": "Feature"
        }

        // arrayRecord.properties = record;
        // arrayRecord.name = form.formName
        if (form.formId == commonFunc.mdpeForms.customer.formId) {
            if (record[commonFunc.customerWidgetIds.customerType] == "Domestic") {
                arrayRecord.name = "agp_gd_domestic_customer"
            }
            else {
                arrayRecord.name = "agp_gd_customer"
            }
        }
        else {
            arrayRecord.name = form.formName
        }
        arrayRecord.properties = {
            _id: record._id,
            submittedBy: record.submittedBy,
            accuracy: null,
            deleted: false
        };
        if (form.formId == commonFunc.mdpeForms.CommercialMetersMDPE.formId)
            arrayRecord.properties.customer_class = "Commercial";
        if (form.formId == commonFunc.mdpeForms.MRSMDPE.formId)
            arrayRecord.properties.customer_class = "Industrial";
        if (geoData && geoData.properties && geoData.properties.accuracy)
            arrayRecord.properties.accuracy = geoData.properties.accuracy;
        arrayRecord.properties.projectDetails = project;
        arrayRecord.geometry = geoData ? geoData.geometry : null;
        if (arrayRecord.geometry && arrayRecord.geometry.coordinates && arrayRecord.geometry.coordinates.length) {
            if (arrayRecord.geometry.type == "LineString")
                arrayRecord.geometry.coordinates = arrayRecord.geometry.coordinates.map(x => x.map(y => Number(y)));
            else if (arrayRecord.geometry.type == "Point")
                arrayRecord.geometry.coordinates = arrayRecord.geometry.coordinates.map(x => Number(x));
        }
        // if (record.upstreamWeld)
        arrayRecord.properties.upstreamWeld = record.upstreamWeld;
        // if (record.downstreamWeld)
        arrayRecord.properties.downstreamWeld = record.downstreamWeld;
        // adding point geodata for surveying form
        if (form.formId == commonFunc.forms.survey.formId) {
            if (record[commonFunc.surveyingWidgetIds.location]) {
                let locationArray = record[commonFunc.surveyingWidgetIds.location].split(",");
                arrayRecord.geometry = {
                    "coordinates": [
                        Number(locationArray[1]),
                        Number(locationArray[0])
                    ],
                    "type": "Point"
                }
            }
        }
        async.forEachSeries(skeleton, function (widget, nextWidget) {
            if (record[widget.id]) {
                if (widget.type == "camera") {
                    arrayRecord.properties[widget.label] = record[widget.id];
                    nextWidget();
                } else
                    if (widget.type == "heading" && widget.isTable) {
                        if (record[widget.id].length) {
                            let tableArray = [];
                            async.forEachSeries(record[widget.id], function (tableEntry, nextTableEntry) {
                                let tableRecord = {};
                                async.forEachSeries(Object.keys(tableEntry), function (key, nextKey) {
                                    let widgetIndex = skeleton.findIndex(x => x.id == key);
                                    if (widgetIndex == -1) {
                                        tableRecord[key] = tableEntry[key];
                                        nextKey();
                                    }
                                    else if (skeleton[widgetIndex].type == "camera") {
                                        tableRecord[skeleton[widgetIndex].label] = tableEntry[key];
                                        nextKey();
                                    }
                                    else {
                                        tableRecord[skeleton[widgetIndex].label] = tableEntry[key];
                                        nextKey();
                                    }
                                }, function (err) {
                                    tableArray.push(tableRecord);
                                    nextTableEntry(err);
                                })
                            }, function (err) {
                                arrayRecord.properties[widget.label] = tableArray;
                                nextWidget(err);
                            })
                        } else {
                            arrayRecord.properties[widget.label] = record[widget.id];
                            nextWidget();
                        }
                    } else if (widget.type == "break") {
                        nextWidget();
                    } else {
                        arrayRecord.properties[widget.label] = record[widget.id];
                        nextWidget();
                    }
            } else {
                arrayRecord.properties[widget.label] = "";
                nextWidget();
            }
        }, function (err) {
            //   commonFunc.fetchRecordAttachmentsForExport(record._id, function (files) {
            //     if (files.status == commonFunc.statusCodes.mongoErrorStatusCode) {
            //       arrayRecord.exportError = files.message;
            //       callback(arrayRecord)
            //     }
            //     else if (files.length > 0) {
            //       async.forEachSeries(files, function (attachment, nextAttachment) {
            //         commonFunction.exportAttachmentsMedia(record, form, attachment, function (mediaPath, filename) {
            //           if (mediaPath) {
            //             insertFileToPostgres(filename, record, form, client, function (res) {
            //               if (res.status == commonFunc.postgresql.status.success) {
            //                 // tableRecord[skeleton[widgetIndex].label] = mediaPath;
            //                 nextAttachment()
            //               } else {
            //                 arrayRecord.exportError = res;
            //                 nextAttachment(res);
            //               }
            //             })
            //           } else {
            //             nextAttachment();
            //           }
            //         })
            //       }, function (err) {
            //         callback(arrayRecord);
            //       })
            //     } else {
            //       callback(arrayRecord);
            //     }
            //   })
            callback(arrayRecord)
        })
    } catch (e) {
        console.log(e + "eeeeeeeee");

    }


}

function weldDataByJointNumber(db, weldNumber, project, callback) {
    try {
        let data = []
        fetchWeldRecordsByJointNumber(db, weldNumber, project, function (weldData) {
            if (weldData && weldData.length) {
                data = weldData
                async.forEachSeries(weldData, function (weldRecord, nextWeld) {
                    fetchAssetsByPipeNumber(db, weldRecord, project, function (steelRecord) {
                        if (steelRecord && steelRecord.length) {
                            data = data.concat(steelRecord)
                            nextWeld()
                        } else {
                            nextWeld()
                        }
                    })
                }, function (res) {
                    callback(data)
                })
            } else {
                callback()
            }
        })
    } catch (err) {
        console.error(err + "weldDataByJointNumber");
    }

}


async function fetchWeldRecordsByJointNumber(db, jointNos, project, callback) {
    try {
        let weldRecords = await db.collection("SteelWelding").find({ "Weld Joint Number": { $in: jointNos }, "projectId": ObjectId.createFromHexString(project._id.toString()), isDeleted: false }).toArray();
        if (weldRecords.length) {
            callback(weldRecords);
        } else {
            callback()
        }
    } catch (Err) { console.error(Err + "fetchWeldRecordsByJointNumber") }


}

function fetchAssetsByPipeNumber(db, welds, project, callback) {
    try {
        let assetsData = []
        let upStreamPipe = welds[commonFunc.weldWidgetIds.upstreamPipeNo];
        let downStreamPipe = welds[commonFunc.weldWidgetIds.downstreamPipeNo];

        let upStreamFormId = welds[commonFunc.weldWidgetIds.upstreamFormId]
        let downstreamFormId = welds[commonFunc.weldWidgetIds.downstreamFormId]

        fetchAssets.fetchAssetCollection(upStreamFormId ? upStreamFormId : commonFunc.forms.Pipe.formId, function (collection) {
            fetchAllAssetsForCrossing(db, collection, project, upStreamPipe, function (upStreamData) {
                if (upStreamData)
                    assetsData.push(upStreamData)
                fetchAssets.fetchAssetCollection(downstreamFormId ? downstreamFormId : commonFunc.forms.Pipe.formId, function (collection) {
                    fetchAllAssetsForCrossing(db, collection, project, downStreamPipe, function (downStreamData) {
                        if (downStreamData)
                            assetsData.push(downStreamData)
                        callback(assetsData)
                    })
                })
            })
        })
    } catch (Err) { console.error(Err + "fetchAssetsByPipeNumber") }

}

async function fetchAllAssetsForCrossing(db, collection, project, uniqueId, callback) {
    try {

        let crossingData = await db.collection(collection).findOne({ "projectId": ObjectId.createFromHexString(project._id.toString()), "uniqueId": uniqueId });
        if (crossingData) {
            callback(crossingData)
        } else {
            callback()
        }
    } catch (Err) { console.error(Err + "fetchAllAssetsForCrossing") }
}

var steelForms = [
    // activity Forms
    {
        formId: commonFunc.forms.RowCleaningandGrading.formId,
        formName: commonFunc.forms.RowCleaningandGrading.formName,
        type: "activity"
    },
    {
        formId: commonFunc.forms.Stringing.formId,
        formName: commonFunc.forms.Stringing.formName,
        type: "activity"
    },
    {
        formId: commonFunc.forms.Coating.formId,
        formName: commonFunc.forms.Coating.formName,
        type: "activity"
    },
    {
        formId: commonFunc.forms.Trenching.formId,
        formName: commonFunc.forms.Trenching.formName,
        type: "activity"
    },
    {
        formId: commonFunc.forms.Lowering.formId,
        formName: commonFunc.forms.Lowering.formName,
        type: "activity"
    },
    {
        formId: commonFunc.forms.Backfilling.formId,
        formName: commonFunc.forms.Backfilling.formName,
        type: "activity"
    },
    {
        formId: commonFunc.forms.Radiography.formId,
        formName: commonFunc.forms.Radiography.formName,
        type: "activity"
    },
    {
        formId: commonFunc.forms.Ultrasonic.formId,
        formName: commonFunc.forms.Ultrasonic.formName,
        type: "activity"
    },
    {
        formId: commonFunc.forms.DPT.formId,
        formName: commonFunc.forms.DPT.formName,
        type: "activity"
    },
    {
        formId: commonFunc.forms.Hydrotest.formId,
        formName: commonFunc.forms.Hydrotest.formName,
        type: "activity"
    },
    {
        formId: commonFunc.forms.Crossings.formId,
        formName: commonFunc.forms.Crossings.formName,
        type: "activity",
        externalName: "HDD Crossings"
    },
    {
        formId: commonFunc.forms.RestorationandMarker.formId,
        formName: commonFunc.forms.RestorationandMarker.formName,
        type: "activity"
    },
    {
        formId: commonFunc.forms.miscellaneous.formId,
        formName: commonFunc.forms.miscellaneous.formName,
        type: "activity"
    },
    {
        formId: commonFunc.forms.RouteDesign.formId,
        formName: commonFunc.forms.RouteDesign.formName,
        type: "activity"
    },
    {
        formId: commonFunc.forms.Weldrepair.formId,
        formName: commonFunc.forms.Weldrepair.formName,
        type: "activity"
    },
    {
        formId: commonFunc.forms.survey.formId,
        formName: commonFunc.forms.survey.formName,
        type: "activity"
    },
    {
        formId: commonFunc.forms.DailyComments.formId,
        formName: commonFunc.forms.DailyComments.formName
    },
    {
        formId: commonFunc.forms.NDT_MPT.formId,
        formName: commonFunc.forms.NDT_MPT.formName,
        type: "activity"
    },
    // ------ asset Forms -------
    {
        formId: commonFunc.forms.Pipe.formId,
        formName: "gd_main",
        type: "asset",
        externalName: "Steel Pipe"
    },
    {
        formId: commonFunc.forms.Welding.formId,
        formName: "gd_weld",
        type: "asset",
        externalName: "Weld"
    },
    {
        formId: commonFunc.forms.Elbow.formId,
        formName: "gd_elbow",
        type: "asset",
        externalName: "Elbow"
    },
    {
        formId: commonFunc.forms.Cap.formId,
        formName: "gd_cap",
        type: "asset",
        externalName: "End Cap"
    },
    {
        formId: commonFunc.forms.Tee.formId,
        formName: "gd_tee",
        type: "asset",
        externalName: "Tee"
    },
    {
        formId: commonFunc.forms.CNGStation.formId,
        formName: "agp_gd_cng_station",
        type: "asset",
        externalName: "CNG Station"
    },
    {
        formId: commonFunc.forms.CityGasStation.formId,
        formName: "gd_reg_sta_site",
        type: "asset",
        externalName: "CGS"
    },
    {
        formId: commonFunc.forms.Reducer.formId,
        formName: "gd_reducer",
        type: "asset",
        externalName: "Reducer"
    },
    {
        formId: commonFunc.forms.RegulatorStation.formId,
        formName: "gd_regulating_station",
        type: "asset",
        externalName: "gd_regulating_station"
    },
    // {
    //   formId: commonFunc.forms.upstream.formId,
    //   formName: commonFunc.forms.upstream.formName
    // },
    // {
    //   formId: commonFunc.forms.downstream.formId,
    //   formName: commonFunc.forms.downstream.formName
    // },
    {
        formId: commonFunc.forms.Bend.formId,
        formName: "agp_gd_bend",
        type: "asset",
        externalName: "Bend"
    },
    {
        formId: commonFunc.forms.CpTestStation.formId,
        formName: "cp_test_station",
        type: "asset",
        externalName: "Test Lead Point"
    },
    {
        formId: commonFunc.forms.CpAnodeStation.formId,
        formName: "cp_anode",
        type: "asset",
        externalName: "CP Anode Bed"
    },
    // {
    //   formId: commonFunc.forms.drafting.formId,
    //   formName: commonFunc.forms.drafting.formName
    // },
    {
        formId: commonFunc.forms.valve.formId,
        formName: "agp_gd_valve_chamber",
        type: "asset",
        externalName: "Valve Chamber"
    },
    {
        formId: commonFunc.forms.insulationJoint.formId,
        // formName: commonFunc.forms.insulationJoint.formName,
        formName: "gd_monolithic_insulating_device",
        type: "asset",
        externalName: "Insulating Device"
    },
    {
        formId: commonFunc.forms.flange.formId,
        // formName: commonFunc.forms.flange.formName,
        formName: "gd_flange",
        type: "asset",
        externalName: "Flange"
    },
    {
        formId: commonFunc.forms.LCNG.formId,
        // formName: commonFunc.forms.flange.formName,
        formName: "agp_gd_lcng_station",
        type: "asset",
        externalName: "LCNG Station"
    },
    {
        formId: commonFunc.forms.AboveGroundPiping.formId,
        // formName: commonFunc.forms.flange.formName,
        formName: "agp_gd_above_ground_piping",
        type: "asset",
        externalName: "above ground piping"
    },


];

var mdpeForms = [
    {
        formId: commonFunc.mdpeForms.PipeMDPE.formId,
        formName: "gd_service",
        type: "asset",
        externalName: "MDPE Pipe"
    },
    {
        formId: commonFunc.mdpeForms.ElbowMDPE.formId,
        formName: "gd_elbow",
        type: "asset",
        externalName: "Elbow"
    },
    {
        formId: commonFunc.mdpeForms.ReducerMDPE.formId,
        formName: "gd_reducer",
        type: "asset",
        externalName: "Reducer"
    },
    {
        formId: commonFunc.mdpeForms.CouplerMDPE.formId,
        formName: "gd_coupling",
        type: "asset",
        externalName: "Coupler"
    },
    {
        formId: commonFunc.mdpeForms.TeeMDPE.formId,
        formName: "gd_tee",
        type: "asset",
        externalName: "Tee"
    },
    {
        formId: commonFunc.mdpeForms.SaddleMDPE.formId,
        formName: "gd_saddle",
        type: "asset",
        externalName: "Saddle"
    },
    {
        formId: commonFunc.mdpeForms.EndCap.formId,
        formName: "gd_cap",
        type: "asset",
        externalName: "End Cap"
    },
    {
        formId: commonFunc.mdpeForms.TransitionFittingMDPE.formId,
        formName: "gd_transition_fitting",
        type: "asset",
        externalName: "Transition Fitting"
    },
    {
        formId: commonFunc.mdpeForms.PEValveMDPE.formId,
        formName: "gd_valve",
        type: "asset",
        externalName: "Valve"
    },
    {
        formId: commonFunc.mdpeForms.ServiceRegulatorMDPE.formId,
        formName: "gd_demand_point",
        type: "asset",
        externalName: "Service Regulator"
    },
    {
        formId: commonFunc.mdpeForms.MRSMDPE.formId,
        formName: "agp_gd_meter",
        type: "asset",
        externalName: "Meter"
    },
    {
        formId: commonFunc.mdpeForms.DRSMDPE.formId,
        formName: "gd_regulating_station",
        type: "asset",
        externalName: "DRS"
    },
    {
        formId: commonFunc.mdpeForms.MarkerMDPE.formId,
        formName: "Restoration Marker",
        type: "asset",
        externalName: "Route Marker"
    },
    {
        formId: commonFunc.mdpeForms.CommercialMetersMDPE.formId,
        formName: "agp_gd_meter",
        type: "asset",
        externalName: "Meter"
    },
    {
        formId: commonFunc.mdpeForms.DailyCommentsMDPE.formId,
        formName: "Daily Comments",
        type: "asset",
        externalName: "Daily Comments"
    },
    {
        formId: commonFunc.mdpeForms.customer.formId,
        formName: "Customer",
        type: "asset",
        externalName: "Customer"
    }, {
        formId: commonFunc.mdpeForms.dcu.formId,
        formName: "agp_dcu",
        type: "asset",
        externalName: "DCU"
    },
]

module.exports = { exportData };