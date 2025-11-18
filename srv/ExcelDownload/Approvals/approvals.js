var commonFunc = require('../MainFiles/form');
var commonFunction = require('../commonFunction/commonPdfFunction')
const { ObjectId } = require('bson');
const async = require('async');
const { MongoClient } = require("mongodb");
var commonFunction = require('../commonFunction/commonPdfFunction');
// const uri = "mongodb://Amiya:Amiya1999@74.225.222.62:27017/";
const uri = "mongodb+srv://azure:omJdbFpGU5RJBqQm@cluster1.qbami.mongodb.net/?retryWrites=true&w=majority&appName=Cluster1";
const client = new MongoClient(uri, { useNewUrlParser: true, useUnifiedTopology: true });
// var ObjectID = require('bson-objectid')
// var workflow = require('./models/workflow')
// var projectViews = require('task-module/models/taskView');
// var userViews = require('user-module/models/userview');
// var getdeviceKeysByUserName = require('../../../utils/utils').getdeviceKeysByUserName;
// //var sendautomail = require('../../../utils/utils').sendautomail;
// var sendautomailwithcc = require('../../../utils/utils').sendautomailwithcc;

// var pushNotifications = require('../../../utils/utils').pushNotifications;
// var notificationmodel = require("../../../notifications/models/notificationmodel");
// var formidable = require('formidable');
// var async = require('async');
// var assets = require('../../../ThinkGasCustomizations/thinkgas-module/thinkgas-assets/assets');
// var constant = require('../../../Common/constants');
/**
 * @description Function to edit the submitted record
 * @author Javeria
 * @param {*} id - recordId
 * @param {*} body - object consisting record data
 * @param {*} callback - callback function
 */

function editRecord(id, body, callback) {

  commonFunction.fetchAssetCollection(body.formId, function (collection) {

    if (collection.status == commonFunc.statusCodes.mongoErrorStatusCode) {
      callback(collection);
    } else {
      mdpePipeConsumption(body, function (ifLimitExceeds) {
        if (ifLimitExceeds) {
          callback({ "status": 208, "message": "Limit Exceeded" });
        } else {
          let recordType = body.recordType;
          delete body.recordType;
          body.formId = ObjectID(body.formId);
          body.lastUpdatedDate = new Date().toISOString();
          if (body.projectId)
            body.projectId = ObjectID(body.projectId);
          collection.findByIdAndUpdate(id, { $set: body }, function (err, post) {
            if (err) {
              log.error("Application error", err);
              callback({ message: "Something went wrong", status: 500 });
            } else if (post) {
              var obj = {
                recordId: ObjectID(id),
                updatedBy: body.lastUpdatedBy,
                lastUpdatedDate: new Date(),
                previousData: post,
                updatedData: body
              }
              commonFunction.recordEditHistoryFunc(obj, recordType, function (rslt) {
                callback(rslt)
              })

            }
          });
        }
      })
    }
  })
}

function mdpePipeConsumption(body, callback) {
  if (body.formId == commonFunc.mdpeForms.PipeMDPE.formId) {
    assets.assetConsumptionTracking(body, body, body.formId, "update", function (ifLimitExceeds) {
      callback(ifLimitExceeds);
    })
  } else {
    callback()
  }
}

function updateWorkflowStatus(body, callback) {
  commonFunction.fetchAssetCollection(body.formId, function (collection) {
    collection.findById(ObjectID(body.recordId), function (err, record) {
      if (err) {
        callback(commonFunc.errorCallback);
      } else if (record) {
        let recordType = body.recordType;
        delete body.recordType;
        // approving the record
        if (body.Status == commonFunc.QCApprovalStatus.approved) {
          if (record._doc[commonFunc.QCStatus.key] == commonFunc.QCStatus.pending) { // record is pending
            workflow.count({ recordId: ObjectID(body.recordId), Status: commonFunc.QCApprovalStatus.rejected }, function (err, rejectedCount) {
              // if the record is rejected before then the status will be saved to Re-Validated, or it is approved
              body.Status = rejectedCount ? commonFunc.QCApprovalStatus.revalidated : commonFunc.QCApprovalStatus.approved;
              insertWorkflowHistory(body, function (rslt) {
                if (rslt.status == commonFunc.statusCodes.successStatusCode) {
                  // saving the workflow history
                  changeRecordQCSatus(body, recordType, collection, rejectedCount ? commonFunc.QCStatus.revalidated : commonFunc.QCStatus.approved, function (response) {
                    callback(response);
                  })
                } else {
                  callback(rslt);
                }
              })
            })
          } else { // record is already approved or rejected
            callback({ status: commonFunc.statusCodes.alreadyAvailable, message: "You can approve only a Pending Record" });
          }
        }
        // rejecting the record
        else if (body.Status == commonFunc.QCApprovalStatus.rejected) {
          if (record._doc[commonFunc.QCStatus.key] != commonFunc.QCStatus.rejected) {  // record is not already rejected
            // changing the record Status
            insertWorkflowHistory(body, function (rslt) {
              if (rslt.status == commonFunc.statusCodes.successStatusCode) {
                // saving the workflow history
                changeRecordQCSatus(body, recordType, collection, commonFunc.QCStatus.rejected, function (response) {
                  callback(response);
                  if (response.status == commonFunc.statusCodes.successStatusCode) {
                    // Added on 10-01-2022
                    let userId;
                    if (record._doc["lastUpdatedBy"])
                      userId = record._doc["lastUpdatedBy"];
                    else
                      userId = record._doc["submittedBy"];
                    fetchUserEmailbyId(userId, function (error, emailId) {
                      sendEmailAndPushNotification(body, emailId);
                    })
                  }
                })
              } else {
                callback(rslt);
              }
            })
          } else {  // record is already rejected
            callback({ status: commonFunc.statusCodes.alreadyAvailable, message: "You cannot reject a Record which is already rejected" });
          }
        }
        // record is sent for re-approval
        else {
          if (record._doc[commonFunc.QCStatus.key] == commonFunc.QCStatus.rejected) { // record is in rejected status
            insertWorkflowHistory(body, function (rslt) {
              if (rslt.status == commonFunc.statusCodes.successStatusCode) {
                // saving the workflow history
                changeRecordQCSatus(body, recordType, collection, commonFunc.QCStatus.pending, function (response) {
                  callback(response);
                })
              } else {
                callback(rslt);
              }
            })
          } else { // record is not in rejected status
            callback({ status: commonFunc.statusCodes.alreadyAvailable, message: "You can only send a Rejected Record for Re-approval" });
          }
        }
      } else {
        callback({ status: commonFunc.statusCodes.noDataStatusCode, message: commonFunc.messages.noDataFound });
      }
    })
  })
}

function insertWorkflowHistory(data, callback) {
  workflow.create(data, function (err, obj) {
    if (err) {
      callback(commonFunc.errorCallback);
    } else {
      callback({ status: commonFunc.statusCodes.successStatusCode, message: "Record inserted Successfully" });
    }
  })
}

function changeRecordQCSatus(body, recordType, collection, Status, callback) {
  var updateQuery = {};
  updateQuery[commonFunc.QCStatus.key] = Status;
  updateQuery[commonFunc.latestApprovalDate] = new Date().toISOString();
  if (Status == commonFunc.QCStatus.approved || Status == commonFunc.QCStatus.revalidated) {
    updateQuery["lastUpdatedDate"] = new Date().toISOString();
  }
  collection.findByIdAndUpdate(ObjectID(body.recordId), updateQuery, function (err, post) {
    if (err) {
      callback(commonFunc.errorCallback);
    } else {
      callback({ status: commonFunc.statusCodes.successStatusCode, message: recordType + " " + body.Status + " Successfully", QCStatus: Status });
    }
  })
}

function sendEmailAndPushNotification(body, cc) {
  projectViews.findOne({ _id: ObjectID(body.projectId) }, { departmentId: 1, name: 1, equipmentType: 1 }, function (err, project) {
    if (err) {
      console.log("err", err);
    } else {
      commonFunction.fetchAssetCollection(body.formId, function (collection) {
        collection.findOne({ _id: ObjectID(body.recordId), projectId: ObjectID(body.projectId) }, function (err, record) {
          if (err) {
            console.log("err", err);
          } else {
            prepareFormLevelRejectAttribute(body, record, function (mailAttribute, notificationAttribute, formAttributeKey, formAttributeValue) {
              sendEmail(project, record, body, mailAttribute, formAttributeKey, formAttributeValue, cc);
              sendPushNotification(project, record, body, notificationAttribute);
            })
          }
        })
      })
    }
  })
}

// Preparing Form level specific attribute message for rejection mail and push notification
function prepareFormLevelRejectAttribute(body, record, callback) {
  let mailAttribute;
  let notificationAttribute;
  let formAttributeKey;
  let formAttributeValue;

  switch (body.formId) {
    case commonFunc.forms.survey.formId: {
      mailAttribute = ' with <span style="color: cornflowerblue;font-weight: bold;">Remarks: ' + record._doc[commonFunc.surveyingWidgetIds.remarks] + '</span> ';
      notificationAttribute = ' with Remarks: ' + record._doc[commonFunc.surveyingWidgetIds.remarks] + ' ';
      formAttributeKey = "Remarks";
      formAttributeValue = record._doc[commonFunc.surveyingWidgetIds.remarks];
      break;
    }
    case commonFunc.forms.RowCleaningandGrading.formId: {
      mailAttribute = ' with <span style="color: cornflowerblue;font-weight: bold;">KM: ' + record._doc[commonFunc.rowCleaningWidgetids.km] + '</span> ';
      notificationAttribute = ' with KM: ' + record._doc[commonFunc.rowCleaningWidgetids.km] + ' ';
      formAttributeKey = "KM";
      formAttributeValue = record._doc[commonFunc.rowCleaningWidgetids.km];
      break;
    }
    case commonFunc.forms.Stringing.formId: {
      mailAttribute = ' with <span style="color: cornflowerblue;font-weight: bold;">Pipe No: ' + record._doc[commonFunc.stringingWidgetIds.pipeNo] + '</span> ';
      notificationAttribute = ' with Pipe No: ' + record._doc[commonFunc.stringingWidgetIds.pipeNo] + ' ';
      formAttributeKey = "Pipe No";
      formAttributeValue = record._doc[commonFunc.stringingWidgetIds.pipeNo];
      break;
    }
    case commonFunc.forms.Ultrasonic.formId: {
      mailAttribute = ' with <span style="color: cornflowerblue;font-weight: bold;">Joint No: ' + record._doc[commonFunc.ultrasonicWidgets.jointNumber] + '</span> ';
      notificationAttribute = ' with Joint No: ' + record._doc[commonFunc.ultrasonicWidgets.jointNumber] + ' ';
      formAttributeKey = "Joint No"
      formAttributeValue = record._doc[commonFunc.ultrasonicWidgets.jointNumber];
      break;
    }
    case commonFunc.forms.Radiography.formId: {
      mailAttribute = ' with <span style="color: cornflowerblue;font-weight: bold;">Joint No: ' + record._doc[commonFunc.radiographyWidgets.weldJointNumber] + '</span> ';
      notificationAttribute = ' with Joint No: ' + record._doc[commonFunc.radiographyWidgets.weldJointNumber] + ' ';
      formAttributeKey = "Joint No";
      formAttributeValue = record._doc[commonFunc.radiographyWidgets.weldJointNumber];
      break;
    }
    case commonFunc.forms.DPT.formId: {
      mailAttribute = ' with <span style="color: cornflowerblue;font-weight: bold;">Joint No: ' + record._doc[commonFunc.ndtPtWidgetIds.jointNo] + '</span> ';
      notificationAttribute = ' with Joint No: ' + record._doc[commonFunc.ndtPtWidgetIds.jointNo] + ' ';
      formAttributeKey = "Joint No";
      formAttributeValue = record._doc[commonFunc.ndtPtWidgetIds.jointNo];
      break;
    }
    case commonFunc.forms.Weldrepair.formId: {
      mailAttribute = ' with <span style="color: cornflowerblue;font-weight: bold;">Weld Joint Number: ' + record._doc[commonFunc.weldRepairWidgetIds.weldJointNumber] + '</span> ';
      notificationAttribute = ' with Weld Joint Number: ' + record._doc[commonFunc.weldRepairWidgetIds.weldJointNumber] + ' ';
      formAttributeKey = "Weld Joint Number";
      formAttributeValue = record._doc[commonFunc.weldRepairWidgetIds.weldJointNumber];
      break;
    }
    case commonFunc.forms.Coating.formId: {
      mailAttribute = ' with <span style="color: cornflowerblue;font-weight: bold;">Joint No: ' + record._doc[commonFunc.coatingWidgetIds.weldJointNumber] + '</span> ';
      notificationAttribute = ' with Joint No: ' + record._doc[commonFunc.coatingWidgetIds.weldJointNumber] + ' ';
      formAttributeKey = "Joint No";
      formAttributeValue = record._doc[commonFunc.coatingWidgetIds.weldJointNumber];
      break;
    }
    case commonFunc.forms.Trenching.formId: {
      mailAttribute = ' with <span style="color: cornflowerblue;font-weight: bold;">Joint Nos: ' + (record._doc[commonFunc.trenchingWidgets.weldJointNumber] ? record._doc[commonFunc.trenchingWidgets.weldJointNumber].toString() : '') + '</span> ';
      notificationAttribute = ' with Joint Nos: ' + (record._doc[commonFunc.trenchingWidgets.weldJointNumber] ? record._doc[commonFunc.trenchingWidgets.weldJointNumber].toString() : '') + ' ';
      formAttributeKey = "Joint Nos";
      formAttributeValue = (record._doc[commonFunc.trenchingWidgets.weldJointNumber] ? record._doc[commonFunc.trenchingWidgets.weldJointNumber].toString() : '');
      break;
    }
    case commonFunc.forms.Lowering.formId: {
      mailAttribute = ' with <span style="color: cornflowerblue;font-weight: bold;">Joint Nos: ' + (record._doc[commonFunc.loweringWidgetIds.weldJointNumber] ? record._doc[commonFunc.loweringWidgetIds.weldJointNumber].toString() : '') + '</span> ';
      notificationAttribute = ' with Joint Nos: ' + (record._doc[commonFunc.loweringWidgetIds.weldJointNumber] ? record._doc[commonFunc.loweringWidgetIds.weldJointNumber].toString() : '') + ' ';
      formAttributeKey = "Joint Nos";
      formAttributeValue = (record._doc[commonFunc.loweringWidgetIds.weldJointNumber] ? record._doc[commonFunc.loweringWidgetIds.weldJointNumber].toString() : '');
      break;
    }
    case commonFunc.forms.Backfilling.formId: {
      mailAttribute = ' with <span style="color: cornflowerblue;font-weight: bold;">Joint Nos: ' + (record._doc[commonFunc.backFillingWidgetIds.weldJointNumber] ? record._doc[commonFunc.backFillingWidgetIds.weldJointNumber].toString() : '') + '</span> ';
      notificationAttribute = ' with Joint Nos: ' + (record._doc[commonFunc.backFillingWidgetIds.weldJointNumber] ? record._doc[commonFunc.backFillingWidgetIds.weldJointNumber].toString() : '') + ' ';
      formAttributeKey = "Joint Nos";
      formAttributeValue = (record._doc[commonFunc.backFillingWidgetIds.weldJointNumber] ? record._doc[commonFunc.backFillingWidgetIds.weldJointNumber].toString() : '')
      break;
    }
    case commonFunc.forms.Restoration.formId: {
      mailAttribute = ' with <span style="color: cornflowerblue;font-weight: bold;">Type of markers: ' + record._doc[commonFunc.restorationWidgetIds.markerTypes] + '</span> ';
      notificationAttribute = ' with Type of markers: ' + record._doc[commonFunc.restorationWidgetIds.markerTypes] + ' ';
      formAttributeKey = "Type of markers";
      formAttributeValue = record._doc[commonFunc.restorationWidgetIds.markerTypes];
      break;
    }
    case commonFunc.forms.Crossings.formId: {
      mailAttribute = ' with <span style="color: cornflowerblue;font-weight: bold;">Joint Nos: ' + (record._doc[commonFunc.crossingTestWidgetIds.weldJointNumber] ? record._doc[commonFunc.crossingTestWidgetIds.weldJointNumber].toString() : '') + '</span> ';
      notificationAttribute = ' with Joint Nos: ' + (record._doc[commonFunc.crossingTestWidgetIds.weldJointNumber] ? record._doc[commonFunc.crossingTestWidgetIds.weldJointNumber].toString() : '') + ' ';
      formAttributeKey = "Joint Nos";
      formAttributeValue = (record._doc[commonFunc.crossingTestWidgetIds.weldJointNumber] ? record._doc[commonFunc.crossingTestWidgetIds.weldJointNumber].toString() : '');
      break;
    }
    case commonFunc.forms.Hydrotest.formId: {
      mailAttribute = ' with <span style="color: cornflowerblue;font-weight: bold;">Joint Nos: ' + (record._doc[commonFunc.hydrotestWidgetIds.weldJointNumber] ? record._doc[commonFunc.hydrotestWidgetIds.weldJointNumber].toString() : '') + '</span> ';
      notificationAttribute = ' with Joint Nos: ' + (record._doc[commonFunc.hydrotestWidgetIds.weldJointNumber] ? record._doc[commonFunc.hydrotestWidgetIds.weldJointNumber].toString() : '') + ' ';
      formAttributeKey = "Joint Nos";
      formAttributeValue = (record._doc[commonFunc.hydrotestWidgetIds.weldJointNumber] ? record._doc[commonFunc.hydrotestWidgetIds.weldJointNumber].toString() : '');
      break;
    }
    case commonFunc.forms.RouteDesign.formId: {
      mailAttribute = ' with <span style="color: cornflowerblue;font-weight: bold;">Remarks: ' + record._doc[commonFunc.routeDesignWidgetIds.remarks] + '</span> ';
      notificationAttribute = ' with Remarks: ' + record._doc[commonFunc.routeDesignWidgetIds.remarks] + ' ';
      formAttributeKey = "Remarks";
      formAttributeValue = record._doc[commonFunc.routeDesignWidgetIds.remarks]
      break;
    }
    case commonFunc.forms.Pipe.formId: {
      mailAttribute = ' with <span style="color: cornflowerblue;font-weight: bold;">Pipe No: ' + record._doc[commonFunc.pipeWidgetIds.pipeNo] + '</span> ';
      notificationAttribute = ' with Pipe No: ' + record._doc[commonFunc.pipeWidgetIds.pipeNo] + ' ';
      formAttributeKey = "Pipe No";
      formAttributeValue = record._doc[commonFunc.pipeWidgetIds.pipeNo];
      break;
    }
    case commonFunc.forms.Welding.formId: {
      mailAttribute = ' with <span style="color: cornflowerblue;font-weight: bold;">Weld Joint Number: ' + record._doc[commonFunc.weldWidgetIds.weldJointNumber] + '</span> ';
      notificationAttribute = ' with Weld Joint Number: ' + record._doc[commonFunc.weldWidgetIds.weldJointNumber] + ' ';
      formAttributeKey = "Weld Joint Number";
      formAttributeValue = record._doc[commonFunc.weldWidgetIds.weldJointNumber];
      break;
    }
    case commonFunc.forms.Elbow.formId: {
      mailAttribute = ' with <span style="color: cornflowerblue;font-weight: bold;">Elbow No: ' + record._doc[commonFunc.steelElbowWidgetIds.elbowNo] + '</span> ';
      notificationAttribute = ' with Elbow No: ' + record._doc[commonFunc.steelElbowWidgetIds.elbowNo] + ' ';
      formAttributeKey = "Elbow No";
      formAttributeValue = record._doc[commonFunc.steelElbowWidgetIds.elbowNo];
      break;
    }
    case commonFunc.forms.Cap.formId: {
      mailAttribute = ' with <span style="color: cornflowerblue;font-weight: bold;">Cap No: ' + record._doc[commonFunc.steelCapWidgetIds.capNo] + '</span> ';
      notificationAttribute = ' with Cap No: ' + record._doc[commonFunc.steelCapWidgetIds.capNo] + ' ';
      formAttributeKey = "Cap No";
      formAttributeValue = record._doc[commonFunc.steelCapWidgetIds.capNo];
      break;
    }
    case commonFunc.forms.Tee.formId: {
      mailAttribute = ' with <span style="color: cornflowerblue;font-weight: bold;">Batch No: ' + record._doc[commonFunc.steelTeeWidgetIds.batchNo] + '</span> ';
      notificationAttribute = ' with Batch No: ' + record._doc[commonFunc.steelTeeWidgetIds.batchNo] + ' ';
      formAttributeKey = "Batch No";
      formAttributeValue = record._doc[commonFunc.steelTeeWidgetIds.batchNo];
      break;
    }
    case commonFunc.forms.CNGStation.formId: {
      mailAttribute = ' with <span style="color: cornflowerblue;font-weight: bold;">Name: ' + record._doc[commonFunc.cngStationWidgetIds.name] + '</span> ';
      notificationAttribute = ' with Name: ' + record._doc[commonFunc.cngStationWidgetIds.name] + ' ';
      formAttributeKey = "Name";
      formAttributeValue = record._doc[commonFunc.cngStationWidgetIds.name];
      break;
    }
    case commonFunc.forms.CityGasStation.formId: {
      mailAttribute = ' with <span style="color: cornflowerblue;font-weight: bold;">Name: ' + record._doc[commonFunc.cityGasStationWidgetIds.name] + '</span> ';
      notificationAttribute = ' with Name: ' + record._doc[commonFunc.cityGasStationWidgetIds.name] + ' ';
      formAttributeKey = "Name";
      formAttributeValue = record._doc[commonFunc.cityGasStationWidgetIds.name];
      break;
    }
    case commonFunc.forms.Reducer.formId: {
      mailAttribute = ' with <span style="color: cornflowerblue;font-weight: bold;">Batch No: ' + record._doc[commonFunc.steelReducerWidgetIds.batchNo] + '</span> ';
      notificationAttribute = ' with Batch No: ' + record._doc[commonFunc.steelReducerWidgetIds.batchNo] + ' ';
      formAttributeKey = "Batch No";
      formAttributeValue = record._doc[commonFunc.steelReducerWidgetIds.batchNo];
      break;
    }
    case commonFunc.forms.RegulatorStation.formId: {
      mailAttribute = ' with <span style="color: cornflowerblue;font-weight: bold;">Batch Number/ Lot No: ' + record._doc[commonFunc.steelRegularStationWidgetIds.batchNo] + '</span> ';
      notificationAttribute = ' with Batch Number/ Lot No: ' + record._doc[commonFunc.steelRegularStationWidgetIds.batchNo] + ' ';
      formAttributeKey = "Batch Number/ Lot No";
      formAttributeValue = record._doc[commonFunc.steelRegularStationWidgetIds.batchNo];
      break;
    }
    case commonFunc.forms.Bend.formId: {
      mailAttribute = ' with <span style="color: cornflowerblue;font-weight: bold;">Bend Number: ' + record._doc[commonFunc.bendWidgetIds.bendNo] + '</span> ';
      notificationAttribute = ' with Bend Number: ' + record._doc[commonFunc.bendWidgetIds.bendNo] + ' ';
      formAttributeKey = "Bend Number";
      formAttributeValue = record._doc[commonFunc.bendWidgetIds.bendNo];
      break;
    }
    case commonFunc.forms.CpTestStation.formId: {
      mailAttribute = ' with <span style="color: cornflowerblue;font-weight: bold;">Number: ' + record._doc[commonFunc.cpTestStationWidgetIds.number] + '</span> ';
      notificationAttribute = ' with Number: ' + record._doc[commonFunc.cpTestStationWidgetIds.number] + ' ';
      formAttributeKey = "Number";
      formAttributeValue = record._doc[commonFunc.cpTestStationWidgetIds.number];
      break;
    }
    case commonFunc.forms.CpAnodeStation.formId: {
      mailAttribute = ' with <span style="color: cornflowerblue;font-weight: bold;">Position: ' + record._doc[commonFunc.cpAnodeStationWidgetIds.position] + '</span> ';
      notificationAttribute = ' with Position: ' + record._doc[commonFunc.cpAnodeStationWidgetIds.position] + ' ';
      formAttributeKey = "Position";
      formAttributeValue = record._doc[commonFunc.cpAnodeStationWidgetIds.position];
      break;
    }
    case commonFunc.forms.valve.formId: {
      mailAttribute = ' with <span style="color: cornflowerblue;font-weight: bold;">Batch No: ' + record._doc[commonFunc.steelValveWidgetIds.batchNo] + '</span> ';
      notificationAttribute = ' with Batch No: ' + record._doc[commonFunc.steelValveWidgetIds.batchNo] + ' ';
      formAttributeKey = "Batch No";
      formAttributeValue = record._doc[commonFunc.steelValveWidgetIds.batchNo];
      break;
    }
    case commonFunc.mdpeForms.PipeMDPE.formId: {
      mailAttribute = ' with <span style="color: cornflowerblue;font-weight: bold;">Coil Number/Batch Number: ' + record._doc[commonFunc.mdpePipeWidgetIds.coilNumber] + '</span> ';
      notificationAttribute = ' with Coil Number/Batch Number: ' + record._doc[commonFunc.mdpePipeWidgetIds.coilNumber] + ' ';
      formAttributeKey = "Coil Number/Batch Number";
      formAttributeValue = record._doc[commonFunc.mdpePipeWidgetIds.coilNumber]
      break;
    }
    case commonFunc.mdpeForms.ElbowMDPE.formId: {
      mailAttribute = ' with <span style="color: cornflowerblue;font-weight: bold;">Batch Number/ Lot Number: ' + record._doc[commonFunc.mdpeElbowWidgetIds.batchNo] + '</span> ';
      notificationAttribute = ' with Batch Number/ Lot Number: ' + record._doc[commonFunc.mdpeElbowWidgetIds.batchNo] + ' ';
      formAttributeKey = "Batch Number/ Lot Number";
      formAttributeValue = record._doc[commonFunc.mdpeElbowWidgetIds.batchNo]
      break;
    }
    case commonFunc.mdpeForms.ReducerMDPE.formId: {
      mailAttribute = ' with <span style="color: cornflowerblue;font-weight: bold;">Batch Number/ Lot Number: ' + record._doc[commonFunc.mdpeReducerWidgetIds.batchNo] + '</span> ';
      notificationAttribute = ' with Batch Number/ Lot Number: ' + record._doc[commonFunc.mdpeReducerWidgetIds.batchNo] + ' ';
      formAttributeKey = "Batch Number/ Lot Number"
      formAttributeValue = record._doc[commonFunc.mdpeReducerWidgetIds.batchNo];
      break;
    }
    case commonFunc.mdpeForms.CouplerMDPE.formId: {
      mailAttribute = ' with <span style="color: cornflowerblue;font-weight: bold;">Batch Number/ Lot Number: ' + record._doc[commonFunc.mdpeCouplerWidgetIds.batchNo] + '</span> ';
      notificationAttribute = ' with Batch Number/ Lot Number: ' + record._doc[commonFunc.mdpeCouplerWidgetIds.batchNo] + ' ';
      formAttributeKey = "Batch Number/ Lot Number";
      formAttributeValue = record._doc[commonFunc.mdpeCouplerWidgetIds.batchNo];
      break;
    }
    case commonFunc.mdpeForms.TeeMDPE.formId: {
      mailAttribute = ' with <span style="color: cornflowerblue;font-weight: bold;">Batch Number/ Lot Number: ' + record._doc[commonFunc.mdpeTeeWidgetIds.batchNo] + '</span> ';
      notificationAttribute = ' with Batch Number/ Lot Number: ' + record._doc[commonFunc.mdpeTeeWidgetIds.batchNo] + ' ';
      formAttributeKey = "Batch Number/ Lot Number";
      formAttributeValue = record._doc[commonFunc.mdpeTeeWidgetIds.batchNo];
      break;
    }
    case commonFunc.mdpeForms.SaddleMDPE.formId: {
      mailAttribute = ' with <span style="color: cornflowerblue;font-weight: bold;">Batch Number/ Lot Number: ' + record._doc[commonFunc.mdpeSaddleWidgetIds.batchNo] + '</span> ';
      notificationAttribute = ' with Batch Number/ Lot Number: ' + record._doc[commonFunc.mdpeSaddleWidgetIds.batchNo] + ' ';
      formAttributeKey = "Batch Number/ Lot Number";
      formAttributeValue = record._doc[commonFunc.mdpeSaddleWidgetIds.batchNo]
      break;
    }
    case commonFunc.mdpeForms.EndCap.formId: {
      mailAttribute = ' with <span style="color: cornflowerblue;font-weight: bold;">Batch Number/ Lot Number: ' + record._doc[commonFunc.mdpeCapWidgetIds.batchNo] + '</span> ';
      notificationAttribute = ' with Batch Number/ Lot Number: ' + record._doc[commonFunc.mdpeCapWidgetIds.batchNo] + ' ';
      formAttributeKey = "Batch Number/ Lot Number";
      formAttributeValue = record._doc[commonFunc.mdpeCapWidgetIds.batchNo]
      break;
    }
    case commonFunc.mdpeForms.TransitionFittingMDPE.formId: {
      mailAttribute = ' with <span style="color: cornflowerblue;font-weight: bold;">Batch Number/ Lot Number: ' + record._doc[commonFunc.mdpeTransitionFittingWidgetIds.batchNo] + '</span> ';
      notificationAttribute = ' with Batch Number/ Lot Number: ' + record._doc[commonFunc.mdpeTransitionFittingWidgetIds.batchNo] + ' ';
      formAttributeKey = "Batch Number/ Lot Number";
      formAttributeValue = record._doc[commonFunc.mdpeTransitionFittingWidgetIds.batchNo]
      break;
    }
    case commonFunc.mdpeForms.PEValveMDPE.formId: {
      mailAttribute = ' with <span style="color: cornflowerblue;font-weight: bold;">Batch Number/ Lot Number: ' + record._doc[commonFunc.peValveMdpeWidgetIds.batchNo] + '</span> ';
      notificationAttribute = ' with Batch Number/ Lot Number: ' + record._doc[commonFunc.peValveMdpeWidgetIds.batchNo] + ' ';
      formAttributeKey = "Batch Number/ Lot Number";
      formAttributeValue = record._doc[commonFunc.peValveMdpeWidgetIds.batchNo]
      break;
    }
    case commonFunc.mdpeForms.ServiceRegulatorMDPE.formId: {
      mailAttribute = ' with <span style="color: cornflowerblue;font-weight: bold;">Batch Number/ Lot Number: ' + record._doc[commonFunc.mdpeServiceRegulatorWidgetIds.batchNo] + '</span> ';
      notificationAttribute = ' with Batch Number/ Lot Number: ' + record._doc[commonFunc.mdpeServiceRegulatorWidgetIds.batchNo] + ' ';
      formAttributeKey = "Batch Number/ Lot Number";
      formAttributeValue = record._doc[commonFunc.mdpeServiceRegulatorWidgetIds.batchNo]

      break;
    }
    case commonFunc.mdpeForms.MRSMDPE.formId: {
      mailAttribute = ' with <span style="color: cornflowerblue;font-weight: bold;">Batch Number/ Lot Number: ' + record._doc[commonFunc.mdpeMRSWidgetIds.batchNo] + '</span> ';
      notificationAttribute = ' with Batch Number/ Lot Number: ' + record._doc[commonFunc.mdpeMRSWidgetIds.batchNo] + ' ';
      formAttributeKey = "Batch Number/ Lot Number";
      formAttributeValue = record._doc[commonFunc.mdpeMRSWidgetIds.batchNo]
      break;
    }
    case commonFunc.mdpeForms.DRSMDPE.formId: {
      mailAttribute = ' with <span style="color: cornflowerblue;font-weight: bold;">Batch Number/ Lot Number: ' + record._doc[commonFunc.mdpeDRSWidgetIds.batchNo] + '</span> ';
      notificationAttribute = ' with Batch Number/ Lot Number: ' + record._doc[commonFunc.mdpeDRSWidgetIds.batchNo] + ' ';
      formAttributeKey = "Batch Number/ Lot Number";
      formAttributeValue = record._doc[commonFunc.mdpeDRSWidgetIds.batchNo]
      break;
    }
    case commonFunc.mdpeForms.MarkerMDPE.formId: {
      mailAttribute = ' with <span style="color: cornflowerblue;font-weight: bold;">Type: ' + record._doc[commonFunc.mdpeMarkerWidgetIds.type] + '</span> ';
      notificationAttribute = ' with Type: ' + record._doc[commonFunc.mdpeMarkerWidgetIds.type] + ' ';
      formAttributeKey = "Type"
      formAttributeValue = record._doc[commonFunc.mdpeMarkerWidgetIds.type]
      break;
    }
    case commonFunc.mdpeForms.CommercialMetersMDPE.formId: {
      mailAttribute = ' with <span style="color: cornflowerblue;font-weight: bold;">Batch Number/ Lot Number: ' + record._doc[commonFunc.mdpeCommercialMetersWidgetIds.batchNo] + '</span> ';
      notificationAttribute = ' with Batch Number/ Lot Number: ' + record._doc[commonFunc.mdpeCommercialMetersWidgetIds.batchNo] + ' ';
      formAttributeKey = "Batch Number/ Lot Number";
      formAttributeValue = record._doc[commonFunc.mdpeCommercialMetersWidgetIds.batchNo]
      break;
    }
    default: {
      mailAttribute = '';
      notificationAttribute = '';
      formAttributeKey = '';
      formAttributeValue = '';
      break;
    }
  }
  callback(mailAttribute, notificationAttribute, formAttributeKey, formAttributeValue);
}

function sendEmail(project, record, body, attribute, formAttributeKey, formAttributeValue, cc) {
  let query = {
    "departments": {
      $elemMatch: {
        _id: project.departmentId.toString()
      }
    }
  };
  if (body.adminRole == "Quality User") {
    query.type = 1
  } else {
    query.type = {
      $in: [1, 7]
    }
  }
  userViews.find(query, { email: 1, username: 1 }, function (err, users) {
    if (err) {
      console.log("err", err);
    } else {
      let email = users.map(x => x.email).toString();
      let userNames = users.map(x => x.username).toString().replace(/,/g, ' & ');
      let date = new Date();
      date = date.toDateString() + " " + date.toLocaleTimeString();
      let rejectRedirectUrl = constant.webURL + "#/mainLayout/tasks/map1/" + body.projectId + "/" + project.equipmentType
      commonFunc.mailBodyRecordRejected(userNames, record, body, project, date, attribute, /* formAttributeKey, formAttributeValue, */ rejectRedirectUrl, function (message, heading) {
        //sendautomail(email, message, heading);
        sendautomailwithcc(email, message, heading, cc);
        console.log("email", email);
      })
    }
  })
}

function sendPushNotification(project, record, body, attribute) {
  notificationmodelObject = new notificationmodel({
    taskName: project.name,
    taskId: project._id,
    user: record._doc.submittedBy,
    actionType: record._doc.formName + " Record has been Rejected in Project " + project.name + " by " + body.reviewer + ""
  });
  notificationmodelObject.save(function (err, notifyObj) {
    getdeviceKeysByUserName([record._doc.submittedBy], function (deviceIds) {
      pushNotifications(deviceIds, record._doc.formName + " Record" + attribute + " has been Rejected in Project " + project.name + " by " + body.reviewer + "", "Record Rejected", {
        notification: "Record Rejected",
        notificationObject: notificationmodelObject
      });
      console.log("user", record._doc.submittedBy);
      console.log("device id", deviceIds);
    })
  })
}

function workflowHistory(params, callback) {
  workflow.aggregate([
    {
      $match: {
        recordId: ObjectID(params.recordId),
        projectId: ObjectIDObjectId.createFromHexString(params.projectId)
      }
    },
    {
      $addFields: {
        isOpen: false
      }
    },
    {
      $sort: {
        reviewedDate: -1
      }
    }
  ], function (err, history) {
    if (err) {
      callback(commonFunc.errorCallback);
      console.log("err", err);
    } else {
      callback({ status: commonFunc.statusCodes.successStatusCode, data: history })
    }
  })
  // workflow.find({recordId:ObjectID(params.recordId),projectId:ObjectIDObjectId.createFromHexString(params.projectId)}).sort({reviewedDate:-1}).exec(function(err, history) {
  //   if(err) {
  //     callback(commonFunc.errorCallback);
  //     console.log("err",err);
  //   } else {
  //     callback({status:commonFunc.statusCodes.successStatusCode,data:history})
  //   }
  // })
}

function addAttachments(req, callback) {
  var form = new formidable.IncomingForm();
  form.parse(req, function (err, fields, files) {
    if (err) {
      res.status(500).json(commonFunc.errorCallback);
    } else {
      console.log("files", files);
      var fileNames = Object.keys(files);
      if (fileNames.length) {
        async.forEachSeries(files, function (file, nextFile) {
          commonFunction.addAttachmentToGridfs(file, req.params.recordId, function () {
            nextFile();
          })
          // console.log("file",file);
          // nextFile();
        }, function (err) {
          callback({ "message": "Record submitted successfully.", "status": 200 })
        })
      } else {
        callback({ "message": "Record submitted successfully.", "status": 200 })
      }
    }
  })
}

var steelQCDashboardForms = [
  commonFunc.forms.survey,
  commonFunc.forms.RowCleaningandGrading,
  commonFunc.forms.Stringing,
  commonFunc.forms.Ultrasonic,
  commonFunc.forms.Radiography,
  commonFunc.forms.DPT,
  commonFunc.forms.Weldrepair,
  commonFunc.forms.Coating,
  commonFunc.forms.Trenching,
  commonFunc.forms.Lowering,
  commonFunc.forms.Backfilling,
  commonFunc.forms.Restoration,
  commonFunc.forms.Crossings,
  commonFunc.forms.Hydrotest,
  commonFunc.forms.RouteDesign,
  commonFunc.forms.miscellaneous,
  commonFunc.forms.DailyComments,
  commonFunc.forms.Pipe,
  commonFunc.forms.Welding,
  commonFunc.forms.Elbow,
  commonFunc.forms.Cap,
  commonFunc.forms.Tee,
  commonFunc.forms.CNGStation,
  commonFunc.forms.CityGasStation,
  commonFunc.forms.Reducer,
  commonFunc.forms.RegulatorStation,
  commonFunc.forms.upstream,
  commonFunc.forms.downstream,
  commonFunc.forms.Bend,
  commonFunc.forms.CpTestStation,
  commonFunc.forms.CpAnodeStation,
  commonFunc.forms.drafting,
  commonFunc.forms.valve
];
var mdpeQCDashboardForms = [
  commonFunc.mdpeForms.PipeMDPE,
  commonFunc.mdpeForms.ElbowMDPE,
  commonFunc.mdpeForms.ReducerMDPE,
  commonFunc.mdpeForms.CouplerMDPE,
  commonFunc.mdpeForms.TeeMDPE,
  commonFunc.mdpeForms.SaddleMDPE,
  commonFunc.mdpeForms.EndCap,
  commonFunc.mdpeForms.TransitionFittingMDPE,
  commonFunc.mdpeForms.PEValveMDPE,
  commonFunc.mdpeForms.ServiceRegulatorMDPE,
  commonFunc.mdpeForms.MRSMDPE,
  commonFunc.mdpeForms.DRSMDPE,
  commonFunc.mdpeForms.MarkerMDPE,
  commonFunc.mdpeForms.CommercialMetersMDPE,
  commonFunc.mdpeForms.DailyCommentsMDPE,
  commonFunc.mdpeForms.customer
];

async function getDashboardInfo(params, callback) {
  try {
    let asset, activity;
    if (params.projectType.toString() === 'Steel') {
      asset = await client.db("AGPTRIAL").collection("AssetsForm")
        .find({ objectType: "Steel" }, { projection: { _id: 1, formName: 1, objectType: 1, name: 1 } })
        .toArray();

      activity = await client.db("AGPTRIAL").collection("Activityforms")
        .find({ objectType: "Steel" }, { projection: { _id: 1, formName: 1, objectType: 1, name: 1 } })
        .toArray();

      activity = activity.map(item => ({
        ...item,
        formId: item._id.toString(),
        formName: item.name,
        collectionName: "Activity" + item.name.replace(/[^a-zA-Z0-9]/g, '') 
      }));
    } else {
      asset = await client.db("AGPTRIAL").collection("AssetsForm")
        .find({ objectType: "MDPE" }, { projection: { _id: 1, formName: 1, objectType: 1, name: 1 } })
        .toArray();

      activity = [];
    }

    asset = asset.map(item => ({
      ...item,
      formName: item.name,
      formId: item._id.toString(),
      collectionName: item.objectType +  item.name.replace(/[^a-zA-Z0-9]/g, '')
    }));

    let dashboardForms = [...asset, ...activity];
    // console.log(dashboardForms);
    let parallelFunctions = dashboardForms.map(form => {
      return function (cb) {
        executeDashboardQuery(form, params, function (data) {
          cb(null, data); 
        });
      };
    });

    async.parallel(parallelFunctions, function (err, results) {
      if (err) {
        console.error("Error in async.parallel:", err);
        return callback(commonFunc.errorCallback);
      }
      callback({
        status: commonFunc.statusCodes.successStatusCode,
        data: results
      });
    });
  } catch (error) {
    console.error("Error in getDashboardInfo:", error);
    callback(commonFunc.errorCallback);
  }
}

async function executeDashboardQuery(form, params, callback) {
  // commonFunction.fetchAssetCollection(form.formId, async function (collection) {
    let query;
    let collection=form.collectionName;
    if (form.formId != commonFunc.forms.Pipe.formId) {
      switch (form.formId) {
        case commonFunc.forms.Trenching.formId: {
          query = dashboardLengthQuery(params, commonFunc.trenchingWidgets.sectionLength)
          break;
        }
        case commonFunc.forms.Lowering.formId: {
          query = dashboardLengthQuery(params, commonFunc.loweringWidgetIds.sectionLength)
          break;
        }
        case commonFunc.forms.Backfilling.formId: {
          query = dashboardLengthQuery(params, commonFunc.backFillingWidgetIds.sectionLength)
          break;
        }
        default: {
          query = [
            {
              $facet: {
                "total": [
                  {
                    $match: {
                      projectId: ObjectId.createFromHexString(params.projectId)
                    }
                  },
                  {
                    $group: {
                      _id: null,
                      count: { $sum: 1 }
                    }
                  }
                ],
                "approved": [
                  {
                    $match: {
                      projectId: ObjectId.createFromHexString(params.projectId),
                      "QA/QC Status": commonFunc.QCStatus.approved
                    }
                  },
                  {
                    $group: {
                      _id: null,
                      count: { $sum: 1 }
                    }
                  }
                ],
                "re_validated": [
                  {
                    $match: {
                      projectId: ObjectId.createFromHexString(params.projectId),
                      "QA/QC Status": commonFunc.QCStatus.revalidated
                    }
                  },
                  {
                    $group: {
                      _id: null,
                      count: { $sum: 1 }
                    }
                  }
                ],
                "rejected": [
                  {
                    $match: {
                      projectId: ObjectId.createFromHexString(params.projectId),
                      "QA/QC Status": commonFunc.QCStatus.rejected
                    }
                  },
                  {
                    $group: {
                      _id: null,
                      count: { $sum: 1 }
                    }
                  }
                ],
                "pending": [
                  {
                    $match: {
                      projectId: ObjectId.createFromHexString(params.projectId),
                      "QA/QC Status": commonFunc.QCStatus.pending
                    }
                  },
                  {
                    $group: {
                      _id: null,
                      count: { $sum: 1 }
                    }
                  }
                ]
              }
            },
            {
              $project: {
                "TOTAL COUNT": "$total.count",
                "APPROVED": "$approved.count",
                "REVALIDATED": "$re_validated.count",
                "REJECTED": "$rejected.count",
                "PENDING": "$pending.count"
              }
            }
          ];
        }
      }
    } else {
      query = [
        {
          $facet: {
            "total": [
              {
                $match: {
                  projectId: ObjectId.createFromHexString(params.projectId),
                  "Status": commonFunc.steelAssetStatus.consumed
                }
              },
              {
                $group: {
                  _id: null,
                  count: { $sum: 1 }
                }
              }
            ],
            "approved": [
              {
                $match: {
                  projectId: ObjectId.createFromHexString(params.projectId),
                  "QA/QC Status": commonFunc.QCStatus.approved,
                  "Status": commonFunc.steelAssetStatus.consumed
                }
              },
              {
                $group: {
                  _id: null,
                  count: { $sum: 1 }
                }
              }
            ],
            "re_validated": [
              {
                $match: {
                  projectId: ObjectId.createFromHexString(params.projectId),
                  "QA/QC Status": commonFunc.QCStatus.revalidated,
                  "Status": commonFunc.steelAssetStatus.consumed
                }
              },
              {
                $group: {
                  _id: null,
                  count: { $sum: 1 }
                }
              }
            ],
            "rejected": [
              {
                $match: {
                  projectId: ObjectId.createFromHexString(params.projectId),
                  "QA/QC Status": commonFunc.QCStatus.rejected,
                  "Status": commonFunc.steelAssetStatus.consumed
                }
              },
              {
                $group: {
                  _id: null,
                  count: { $sum: 1 }
                }
              }
            ],
            "pending": [
              {
                $match: {
                  projectId: ObjectId.createFromHexString(params.projectId),
                  "QA/QC Status": commonFunc.QCStatus.pending,
                  "Status": commonFunc.steelAssetStatus.consumed
                }
              },
              {
                $group: {
                  _id: null,
                  count: { $sum: 1 }
                }
              }
            ]
          }
        },
        {
          $project: {
            "TOTAL COUNT": "$total.count",
            "APPROVED": "$approved.count",
            "REVALIDATED": "$re_validated.count",
            "REJECTED": "$rejected.count",
            "PENDING": "$pending.count"
          }
        }
      ];
    }
    await client.connect();
    const db = client.db("AGPTRIAL");
    const collections = db.collection(collection); // Assume collectionName is defined elsewhere

    try {
      const result = await collections.aggregate(query).toArray();
      if (result.length === 0) {
        callback({
          "TOTAL COUNT": [0],
          "formName": form.formName,
          "APPROVED": [0],
          "REVALIDATED": [0],
          "REJECTED": [0],
          "PENDING": [0]
        });
      } else {
        result[0].formName = form.formName;
        callback(result[0]);
      }
    } catch (err) {
      console.error("Error during aggregation:", err);
      callback({
        "TOTAL COUNT": [0],
        "formName": form.formName,
        "APPROVED": [0],
        "REVALIDATED": [0],
        "REJECTED": [0],
        "PENDING": [0]
      });
    }

  // })
}

function dashboardLengthQuery(params, lengthWidget) {
  return [
    {
      $match: {
        "projectId": ObjectId.createFromHexString(params.projectId)
      }
    },
    {
      $facet: {
        "total": [
          {
            $group: {
              _id: null,
              count: { $sum: 1 },
              length: {
                $sum: {
                  $toDecimal: "$" + lengthWidget
                }
              }
            }
          },
          {
            $project: {
              count: {
                $concat: [
                  {
                    $toString: "$count",
                  },
                  " (",
                  {
                    $toString: {
                      $divide: [
                        {
                          $toInt: {
                            $multiply: ["$length", 100]
                          }
                        },
                        100
                      ]
                    }
                  },
                  " m)"
                ]
              }
            }
          }
        ],
        "approved": [
          {
            $match: {
              "QA/QC Status": commonFunc.QCStatus.approved
            }
          },
          {
            $group: {
              _id: null,
              count: { $sum: 1 },
              length: {
                $sum: {
                  $toDecimal: "$" + lengthWidget
                }
              }
            }
          },
          {
            $project: {
              count: {
                $concat: [
                  {
                    $toString: "$count",
                  },
                  " (",
                  {
                    $toString: {
                      $divide: [
                        {
                          $toInt: {
                            $multiply: ["$length", 100]
                          }
                        },
                        100
                      ]
                    }
                  },
                  " m)"
                ]
              }
            }
          }
        ],
        "re_validated": [
          {
            $match: {
              "QA/QC Status": commonFunc.QCStatus.revalidated
            }
          },
          {
            $group: {
              _id: null,
              count: { $sum: 1 },
              length: {
                $sum: {
                  $toDecimal: "$" + lengthWidget
                }
              }
            }
          },
          {
            $project: {
              count: {
                $concat: [
                  {
                    $toString: "$count",
                  },
                  " (",
                  {
                    $toString: {
                      $divide: [
                        {
                          $toInt: {
                            $multiply: ["$length", 100]
                          }
                        },
                        100
                      ]
                    }
                  },
                  " m)"
                ]
              }
            }
          }
        ],
        "rejected": [
          {
            $match: {
              "QA/QC Status": commonFunc.QCStatus.rejected
            }
          },
          {
            $group: {
              _id: null,
              count: { $sum: 1 },
              length: {
                $sum: {
                  $toDecimal: "$" + lengthWidget
                }
              }
            }
          },
          {
            $project: {
              count: {
                $concat: [
                  {
                    $toString: "$count",
                  },
                  " (",
                  {
                    $toString: {
                      $divide: [
                        {
                          $toInt: {
                            $multiply: ["$length", 100]
                          }
                        },
                        100
                      ]
                    }
                  },
                  " m)"
                ]
              }
            }
          }
        ],
        "pending": [
          {
            $match: {
              "QA/QC Status": commonFunc.QCStatus.pending
            }
          },
          {
            $group: {
              _id: null,
              count: { $sum: 1 },
              length: {
                $sum: {
                  $toDecimal: "$" + lengthWidget
                }
              }
            }
          },
          {
            $project: {
              count: {
                $concat: [
                  {
                    $toString: "$count",
                  },
                  " (",
                  {
                    $toString: {
                      $divide: [
                        {
                          $toInt: {
                            $multiply: ["$length", 100]
                          }
                        },
                        100
                      ]
                    }
                  },
                  " m)"
                ]
              }
            }
          }
        ],
      }
    },
    {
      $project: {
        "TOTAL COUNT": {
          $cond: {
            if: { $size: "$total" },
            then: "$total.count",
            else: ["0 (0 m)"]
          }
        },
        "APPROVED": {
          $cond: {
            if: { $size: "$approved" },
            then: "$approved.count",
            else: ["0 (0 m)"]
          }
        },
        "REVALIDATED": {
          $cond: {
            if: { $size: "$re_validated" },
            then: "$re_validated.count",
            else: ["0 (0 m)"]
          }
        },
        "REJECTED": {
          $cond: {
            if: { $size: "$rejected" },
            then: "$rejected.count",
            else: ["0 (0 m)"]
          }
        },
        "PENDING": {
          $cond: {
            if: { $size: "$pending" },
            then: "$pending.count",
            else: ["0 (0 m)"]
          }
        },
      }
    }
  ]
}

/* added on 10-01-2022 */
function fetchUserEmailbyId(userId, callback) {
  userViews.find({ username: userId, type: 2 }, { email: 1, _id: 0 }, function (err, users) {
    if (err) {
      callback(err, null);
    } else {
      let email = users[0].email;
      callback(null, email);
    }
  })

}
module.exports = {
  editRecord: editRecord,
  updateWorkflowStatus: updateWorkflowStatus,
  workflowHistory: workflowHistory,
  addAttachments: addAttachments,
  getDashboardInfo: getDashboardInfo
}
