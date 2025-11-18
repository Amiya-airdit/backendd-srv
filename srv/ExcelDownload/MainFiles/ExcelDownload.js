
var commonFunc=require("./form");
var excelbuilder = require("msexcel-builder-colorfix-custom");
var project=require("./projectDetails")
var generateExcel=require("./generateExcel")
const fs = require('fs');
const os = require('os');
const path = require('path');
const { MongoClient } = require("mongodb");
const { ObjectId } = require('bson');
// const uri = "mongodb://Amiya:Amiya1999@74.225.222.62:27017/";
const uri = "mongodb+srv://azure:omJdbFpGU5RJBqQm@cluster1.qbami.mongodb.net/?retryWrites=true&w=majority&appName=Cluster1";
const client = new MongoClient(uri, { useNewUrlParser: true, useUnifiedTopology: true });

///activities

var RowClearingandGradingExcel=require("../Activity/RowCleaningandGrading")
var BackfillingExcel=require("../Activity/BackFilling");
var CoatingExcel=require("../Activity/Coating");
var electroFusionExcel=require("../Activity/ElectroFusion");
var LoweringExcel=require("../Activity/Lowering");
var MainlineWeldingExcel=require("../Activity/MainLineWelding");
var PEProgressExcel=require("../Activity/PELayingReport");
var PipeBookExcel=require("../Activity/PipeBook");
var QCDashboardExcel=require("../Activity/QCDashboardReport");
var RadiographyExcel=require("../Activity/Radiography");
var StringingExcel=require("../Activity/Stringing");
var TrenchingExcel=require("../Activity/Trenching");
var UltrasonicExcel=require("../Activity/Ultrasonic");
var WelderPerformanceExcel=require("../Activity/WelderPerformance");
var dailyProgressExcel=require("../Activity/dailyProgress");
var DyePenetrantExcel=require("../Activity/dyePenetration");
var levelAndDGPSExcel=require("../Activity/levelAndDGPS");
var MDPEDailyProgressExcel=require("../Activity/mdpeDailyProgress");


async function downloadExcel(data, callback) {
        await client.connect();
        data=JSON.parse(JSON.stringify(data))
        var nowDate = new Date();
        var fileName = (data.projectName.replace(/\//g, '').replace(/,/g, '').replace(/”/g, '') + "-" + data.formName + "-" + Date.now()) + '.xlsx';
        var tempDir = os.tmpdir();
        var filepath = tempDir;
        var workbook = excelbuilder.createWorkbook(filepath, fileName);
        const requestData = {
            projectId: ObjectId.createFromHexString(data.projectId),
            projectName:data.projectName
        };
        project.getProjectDetails(requestData, (result) => {
            if (result instanceof Error) {
                console.error('Error fetching project details:', result);
                callback({ message: 'Error fetching project details', status: 500 });
            } else {
                var projectDetails=result
                switch (data.formid) {
                  case "PipeBook": {
                    generateExcel.generateReportExcel(PipeBookExcel, workbook, data, projectDetails, fileName, filepath, callback)
                      break;
                  }
                  case commonFunc.forms.RowCleaningandGrading.formId: {
                      generateExcel.generateReportExcel(RowClearingandGradingExcel, workbook, data, projectDetails, fileName, filepath,  callback)
                      break;
                  }
                  case commonFunc.forms.Lowering.formId: {
                      generateExcel.generateReportExcel(LoweringExcel, workbook, data, projectDetails, fileName, filepath, callback)
                      break;
                  }
                  case commonFunc.forms.Stringing.formId: {
                      generateExcel.generateReportExcel(StringingExcel, workbook, data, projectDetails, fileName, filepath, callback)
                      break;
                  }
                  case commonFunc.forms.Trenching.formId: {
                      generateExcel.generateReportExcel(TrenchingExcel, workbook, data, projectDetails, fileName, filepath, callback)
                      break;
                  }
                  case commonFunc.forms.Welding.formId: {
                        generateExcel.generateReportExcel(MainlineWeldingExcel, workbook, data, projectDetails, fileName, filepath, callback)
                      break;
                  }
                  case commonFunc.forms.Ultrasonic.formId: {
                      generateExcel.generateReportExcel(UltrasonicExcel, workbook, data, projectDetails, fileName, filepath, callback)
                      break;
                  }
                  case commonFunc.forms.dailyProgress.formId: {
                      generateExcel.generateReportExcel(dailyProgressExcel, workbook, data, projectDetails, fileName, filepath, callback)
                      break;
                  }
                  case commonFunc.forms.Radiography.formId: {
                      generateExcel.generateReportExcel(RadiographyExcel, workbook, data, projectDetails, fileName, filepath, callback)
                      break;
                  }
                  case commonFunc.forms.Coating.formId: {
                      generateExcel.generateReportExcel(CoatingExcel, workbook, data, projectDetails, fileName, filepath, callback)
                      break;
                  }
                  case commonFunc.forms.PELayingReport.formId: {
                      generateExcel.generateReportExcel(PEProgressExcel, workbook, data, projectDetails, fileName, filepath, callback)
                      break;
                  }
                  case commonFunc.mdpeForms.dailyProgress.formId: {
                      generateExcel.generateReportExcel(MDPEDailyProgressExcel, workbook, data, projectDetails, fileName, filepath, callback)
                      break;
                  }
                  case commonFunc.forms.WelderPerformanceReport.formId: {
                      generateExcel.generateReportExcel(WelderPerformanceExcel, workbook, data, projectDetails, fileName, filepath, callback)
                      break;
                  }
                  case commonFunc.forms.Backfilling.formId: {
                      generateExcel.generateReportExcel(BackfillingExcel, workbook, data, projectDetails, fileName, filepath, callback)
                      break;
                  }
                  case commonFunc.forms.DPT.formId: {
                      generateExcel.generateReportExcel(DyePenetrantExcel, workbook, data, projectDetails, fileName, filepath, callback)
                      break;
                  }
                  case commonFunc.levelAndDGPS.formId: {
                      generateExcel.generateReportExcel(levelAndDGPSExcel, workbook, data, projectDetails, fileName, filepath, callback)
                      break;
                  }
                  case commonFunc.forms.steelDashboardReport.formId: {
                      generateExcel.generateReportExcel(QCDashboardExcel, workbook, data, projectDetails, fileName, filepath, callback)
                      break;
                  }
                  case commonFunc.mdpeForms.mdpeDashboardReport.formId: {
                      generateExcel.generateReportExcel(QCDashboardExcel, workbook, data, projectDetails, fileName, filepath, callback)
                      break;
                  }
                  case commonFunc.forms.electroFusionReport.formId: {
                      generateExcel.generateReportExcel(electroFusionExcel, workbook, data, projectDetails, fileName, filepath, callback)
                      break;
                  }
                  default: {
                      callback({ message: commonFunc.messages.excelReportNG, status: commonFunc.statusCodes.noDataStatusCode });
                      break;
                  }
                }       
            }
        });
}

module.exports = {
    downloadExcel
};
