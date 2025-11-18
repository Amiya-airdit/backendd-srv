var excelbuilder = require('msexcel-builder-colorfix-custom');
const { MongoClient } = require("mongodb");
const { ObjectId } = require('bson');
// const uri = "mongodb://Amiya:Amiya1999@74.225.222.62:27017/";
const uri = "mongodb+srv://azure:omJdbFpGU5RJBqQm@cluster1.qbami.mongodb.net/?retryWrites=true&w=majority&appName=Cluster1";
const client = new MongoClient(uri, { useNewUrlParser: true, useUnifiedTopology: true });

// var RowClearingandGrading = require('../excelReports/activityExcelReports/RowCleaningandGrading');
// var Stringing = require('../excelReports/activityExcelReports/Stringing');
// var Trenching = require('../excelReports/activityExcelReports/Trenching');
// var Lowering = require('../excelReports/activityExcelReports/Lowering');
// var MainlineWelding = require('../excelReports/activityExcelReports/MainLineWelding');
// var Radiography = require('../excelReports/activityExcelReports/Radiography');
// var Ultrasonic = require('../excelReports/activityExcelReports/Ultrasonic');
// var PipeBook = require('../excelReports/activityExcelReports/PipeBook');
// var Coating = require("../excelReports/activityExcelReports/Coating");
// var Backfilling = require("../excelReports/activityExcelReports/BackFilling");
// var path = require('path');
// var excelConstants = require('./activityExcelReports/excelConstants');
// var dailyProgress = require('../excelReports/activityExcelReports/dailyProgress');
// var dailyProgressMDPE = require('../excelReports/activityExcelReports/mdpeDailyProgress');
// var peLayingReport = require('../excelReports/activityExcelReports/PELayingReport');
// var DPTReport = require('../excelReports/activityExcelReports/dyePenetration');
// var levelAndDGPSReport = require('../excelReports/activityExcelReports/levelAndDGPS')
// var constants = require('../Common/constants');
// var Vendors = require('../ThinkGasCustomizations/thinkgas-module/thinkgas-vendors/models/vendors');
// var QCDashboard = require('./activityExcelReports/QCDashboardReport');
// var electroFusion = require('./activityExcelReports/ElectroFusion');
function generateSteelExcelReports(data, callback) {
  var nowDate = new Date();

  var date = nowDate.toLocaleString("en", { day: "numeric" }) + '-' +
    nowDate.toLocaleString("en", { month: "short" }) + '-' +
    nowDate.toLocaleString("en", { year: "numeric" });
  var projectName = data.projectName;
  // projectName = projectName.replace(/\//g,'').replace(/\\/g,'').replace(/:/g,'').replace(/,/g,'').replace(/?/g,'').replace(/\*/g,'').replace(/</g,'').replace(/>/g,'').replace(/|/g,'').replace(/,/g,'');
  projectName = projectName.replace(/\//g, '').replace(/,/g, '');
  var fileName = projectName + '_' + date + '.xlsx';
  var filePath = constants.FILE_DOWNLOADS_LOCATION + fileName;
  var workbook = excelbuilder.createWorkbook(constants.FILE_DOWNLOADS_LOCATION, fileName);
  data.date = nowDate.toLocaleDateString();
  getProjectDetails(data, function (projectDetails) {
    if (projectDetails) {
      RowClearingandGrading.generateReport(workbook, data, projectDetails, function (rgExcelReport) {
        Stringing.generateReport(rgExcelReport, data, projectDetails, function (strExcelReport) {
          Trenching.generateReport(strExcelReport, data, projectDetails, function (trExcelReport) {
            Lowering.generateReport(trExcelReport, data, projectDetails, function (LowExcelReport) {
              MainlineWelding.generateReport(LowExcelReport, data, projectDetails, function (MainLineWeldingExcelReport) {
                Radiography.generateReport(MainLineWeldingExcelReport, data, projectDetails, function (RadiographyExcelReport) {
                  Ultrasonic.generateReport(RadiographyExcelReport, data, projectDetails, function (UltrasonicReport) {
                    Coating.generateReport(UltrasonicReport, data, projectDetails, function (CoatingReport) {
                      Backfilling.generateReport(CoatingReport, data, projectDetails, function (BackfillingReport) {
                        levelAndDGPSReport.generateReport(BackfillingReport, data, projectDetails, function (levelAndDGPS) {
                          DPTReport.generateReport(levelAndDGPS, data, projectDetails, function (DPTReport) {
                            PipeBook.generateReport(DPTReport, data, projectDetails, function (PipeBookReport) {
                              excelConstants.prepareActivityProgress(data, function () {
                                excelConstants.prepareCrossingAndHydroTestReportNos(data, function () {
                                  dailyProgress.generateReport(PipeBookReport, data, projectDetails, function (dailyProgressReport) {
                                //    electroFusion.workbook(electroFusionReport, data, projectDetails, function(electroFusionReport) {
                                    QCDashboard.generateReport(dailyProgressReport, {}, projectDetails, function(QCDashboardReport) {
                                      QCDashboardReport.save(function(err){
                                        if (err) {
                                          console.log('workbook saved ' + (err?'failed':'ok'));
                                        } else {
                                          callback({message:'congratulations, your workbook created',filePath:filePath, status:200});
                                        }
                                      });
                                    })
                               //   })
                                  });
                                });
                              })
                            });
                          })
                        })
                      })
                    });
                  })
                })
              })
            })
          })
        })
      });
    } else {
      callback({ message: "Project doesn't exist", status: 204 });
    }
  })
}



function generateMDPEExcelReports(data, callback) {
  var nowDate = new Date();

  var date = nowDate.toLocaleString("en", { day: "numeric" }) + '-' +
    nowDate.toLocaleString("en", { month: "short" }) + '-' +
    nowDate.toLocaleString("en", { year: "numeric" });
  var projectName = data.projectName;
  projectName = projectName.replace(/\//g, '').replace(/,/g, '');
  var fileName = projectName + '_' + date + '.xlsx';
  var filePath = constants.FILE_DOWNLOADS_LOCATION + fileName;
  var workbook = excelbuilder.createWorkbook(constants.FILE_DOWNLOADS_LOCATION, fileName);
  data.date = nowDate.toLocaleDateString();
  getProjectDetails(data, function (projectDetails) {
    if (projectDetails) {
      console.log("MDPE Project report mailing")
      peLayingReport.generateReport(workbook, data, projectDetails, function(PELayingReport){
        excelConstants.prepareActivityProgressMDPE(data,function() {
          dailyProgressMDPE.generateReport(PELayingReport,data,projectDetails,function(dailyProgressReport) {
            QCDashboard.generateReport(dailyProgressReport, {}, projectDetails, function(QCDashboardReport) {
              QCDashboardReport.save(function(err){
                if (err) {
                  console.log('workbook saved ' + (err?'failed':'ok'));
                } else {
                  callback({message:'congratulations, your workbook created',filePath:filePath, status:200});
                }
              });
            })
          })
        })
      });

    } else {
      callback({ message: "Project doesn't exist", status: 204 });
    }
  })
}


// function getProjectDetails(data, callback) {
//   projects.findById(data.projectId, function (err, projectData) {
//     if (!err) {
//       if (projectData.departmentId) {
//         Departments.findById(projectData.departmentId, function (err, Dept) {
//           if (err)
//             callback(projectData)
//           else{
//             if(projectData.clientno) {
//               getClientShortName(projectData, function(err, shortName) {
//                 let projectObj = projectData;
//                 projectObj['GA'] = Dept.name;
//                 projectObj['shortname'] = shortName;

//                 callback(projectObj);
//               })
//             } else {
//               callback(projectObj);
//             }
//           }
//         })
//       } else {
//         callback(projectData)
//       }
//     } else {
//       callback(err)
//     }
//   });
// }

async function getProjectDetails(data, callback) {
  try {
      await client.connect();
      const projectData = await client.db("AGPTRIAL").collection('Projects').findOne({ _id:ObjectId.createFromHexString(data.taskid)  });
      if (projectData) {
          if (projectData.departmentName) {
              const departmentData = await client.db("AGPTRIAL").collection('departments').findOne({ name: projectData.departmentName });
              
              if (departmentData) {
                  if (projectData.clientno) {
                      getClientShortName(projectData, async function (err, shortName) {
                          if (!err) {
                              projectData['GA'] = departmentData.name;
                              projectData['shortname'] = shortName;
                              callback(projectData);
                          } else {
                              callback(projectData);
                          }
                      });
                  } else {
                      projectData['GA'] = departmentData.name;
                      callback(projectData);
                  }
              } else {
                  callback(projectData);
              }
          } else {
              callback(projectData);
          }
      } else {
          callback(new Error('Project not found'));
      }
  } catch (err) {
      callback(err);
  }
}


async function getClientShortName(projectData, callback) {
  try {
      await client.connect();
      const clientId = projectData.clientno[0]._id.toString();
      const vendorData = await client.db("AGPTRIAL").collection('Vendors').findOne({ _id: ObjectId.createFromHexString(clientId) });

      if (vendorData) {
          callback(null, vendorData.shortname);
      } else {
          callback(new Error('Vendor not found'), " ");
      }
  } catch (err) {
      callback(err, " ");
  } 
}




module.exports = {
  generateSteelExcelReports: generateSteelExcelReports,
  generateMDPEExcelReports: generateMDPEExcelReports,
  getProjectDetails: getProjectDetails
}
