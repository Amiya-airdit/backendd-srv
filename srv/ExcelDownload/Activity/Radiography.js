/* Save Radiography report in report tracks collection as 'Radiography' */
var async = require('async');
var excelConstants = require('../MainFiles/excelConstants');
var commonFun = require('../MainFiles/form');
var firstRow = 2;
var firstColumn = 2;
var dateRange;
var commonFunctions = require('../commonFunction/commonPdfFunction');
// var Vendors = require('../../ThinkGasCustomizations/thinkgas-module/thinkgas-vendors/models/vendors');
// var commonFunctions = require('../../pdf/commonPdfFunctions');
const { MongoClient } = require("mongodb");
const { ObjectId } = require('bson');
// const uri = "mongodb://Amiya:Amiya1999@74.225.222.62:27017/";
const uri = "mongodb+srv://azure:omJdbFpGU5RJBqQm@cluster1.qbami.mongodb.net/?retryWrites=true&w=majority&appName=Cluster1";
const client = new MongoClient(uri, { useNewUrlParser: true, useUnifiedTopology: true });

var generateReport = function(workbook,data, projectDetails, callback) {
    excelConstants.fetchReportsData(data, "Radiography", function(excelData) {
      if(Array.isArray(excelData) && excelData.length) {
        data['reportName'] = commonFun.reportNames.radiography;
        data['formid'] = commonFun.forms.Radiography.formId;
        excelConstants.fetchActivityProgress(data, function(progress) {
            var todayProgress = 0;
            var previousProgress = 0;
            var todayRepairProgress = 0;
            var previousRepairProgress = 0;
            var todayRepairAcceptProgress = 0;
            var previousRepairAcceptProgress = 0;
            var totalProgress = 0;
            var totalRepairProgress = 0;
            var totalRepairAcceptProgress = 0;
            if(progress.length) {
                let today = progress[0].Today[0] || " ";
                let previous = progress[0].Previous[0] || " ";
                let todayRepairs = progress[0].TodayRepairs[0] || " ";
                let previousRepairs = progress[0].PreviousRepairs[0] || " ";
                let todayRepairAccepts = progress[0].TodayRepairAccepts[0] || " ";
                let previousRepairAccepts = progress[0].PreviousRepairAccepts[0] || " ";
                if(today.Total)
                todayProgress = parseFloat(today.Total);
                if(previous.Total)
                previousProgress = parseFloat(previous.Total);
                if(todayRepairs.Total)
                todayRepairProgress = parseFloat(todayRepairs.Total);
                if(previousRepairs.Total)
                previousRepairProgress = parseFloat(previousRepairs.Total);
                if(todayRepairAccepts.Total)
                todayRepairAcceptProgress = parseFloat(todayRepairAccepts.Total);
                if(previousRepairAccepts.Total)
                previousRepairAcceptProgress = parseFloat(previousRepairAccepts.Total);
    
            }
            totalProgress = todayProgress + previousProgress;
            totalRepairProgress = todayRepairProgress + previousRepairProgress;
            totalRepairAcceptProgress = todayRepairAcceptProgress + previousRepairAcceptProgress;
    
          dateRange = excelConstants.dateRangeCalculation(data);

          // console.log(progress)
          let details = {};
          let record = JSON.parse(JSON.stringify(excelData[0]));
          details["Reference standard"] = record[commonFun.radiographyWidgets.referenceStandard];
          details["Radiation source"] = record[commonFun.radiographyWidgets.radiationSource];
          details["Film Type"] = record[commonFun.radiographyWidgets.filmType];
          details["Sensitivity"] = record[commonFun.radiographyWidgets.sensitivity];
          details["WPS No"] = record[commonFun.radiographyWidgets.wpsNo];
          details["Type of Panetrameter"] = record[commonFun.radiographyWidgets.typeOfPanetrameter];
          // details["weldNo"] = record[commonFun.radiographyWidgets.weldJointNumber];
          details["weldNo"] = excelData.map(x=> x[commonFun.radiographyWidgets.weldJointNumber]);
          details['projectId'] = projectDetails._id;
          excelConstants.fetchPipeSize(details, function(pipeSpec){
            excelConstants.fetchReportNumber(data, function(reportNo) {
              if(dateRange.reportNo)
                reportNo = "";
              var rowCount = firstRow;
              var colCount = firstColumn;
              // Create a new worksheet with 13 columns and n+35 rows
              var sheet = workbook.createSheet('Radiography Report', 14, excelData.length+35);
              // Fill some data
              sheet.merge({col:colCount,row:rowCount},{col:colCount+2,row:rowCount});
              sheet.set(colCount, rowCount, '');
              sheet.merge({col:colCount+3,row:rowCount},{col:colCount+9,row:rowCount});
        
              sheet.font(colCount+3, rowCount, {name:'Calibri',sz:'20',family:'3',scheme:'-',bold:'true'});
              sheet.set(colCount+3, rowCount, 'RADIOGRAPHY TEST REPORT');
              sheet.align(colCount+3, rowCount, 'center');
              sheet.valign(colCount+3, rowCount, 'center');
              count = 2;
              sheet.height(rowCount, 60);
              sheet.merge({col:colCount+10,row:rowCount},{col:colCount+12,row:rowCount});
              sheet.set(colCount+10, rowCount, '');

        
              let labels1 = ['Sr. No.','Identification','','', 'Welder\n No.', 'Observation','','','Acceptance','','','Type of Repair', 'Remarks'];
              let labels2 = [ '','KM','Joint No.', 'Segment', '','','','','NDT\nAgency','Contractor', 'Execution Partner','',''];
              let projectInfo = ['Project Name','Client', 'Execution Partner','Contractor', 'Doc. No.', 'Reference standard', 'Report No.','Radiation source', 'Report Generated Date', 'Film type', 'WPS No.', 'Type of Panetrameter', 'Density', 'Sensitivity', 'Method', 'Pipe Size & Specification', 'FFD'];
              let recordIds = ['Id_1893177144', 'Id_9516348963','Id_2498501649','Id_3143838734','Id_9442246925','Id_9031910077','Id_9823127606','Id_1773302852','Type of Repair','Id_7282912096']; 
              let pmc = projectDetails.pmcno || " ";
              let contractor = projectDetails.contractorno || " ";
              let client = projectDetails.clientno || " ";
              var today = new Date();
              var date = today.getDate()+'-'+(today.getMonth()+1)+'-'+today.getFullYear();
              // sheet.font(1, 8, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
              rowCount++;
              colCount = firstColumn;
              sheet.merge({col:colCount,row:rowCount},{col:colCount+12,row:rowCount});
              // Project Details
              rowCount++;
              colCount = firstColumn;
              sheet.merge({col:colCount,row:rowCount},{col:colCount+1,row:rowCount});
              sheet.set(colCount, rowCount, projectInfo[0]);
              sheet.font(colCount, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
              
              sheet.merge({col:colCount+2,row:rowCount},{col:colCount+7,row:rowCount});
              sheet.set(colCount+2, rowCount,  projectDetails.name);

              sheet.merge({col:colCount+8,row:rowCount},{col:colCount+12,row:rowCount});
              sheet.set(colCount+8, rowCount, '');

              rowCount++;
              colCount = firstColumn;
              sheet.merge({col:colCount,row:rowCount},{col:colCount+1,row:rowCount});
              sheet.set(colCount, rowCount, projectInfo[1]);
              sheet.font(colCount, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
              
              sheet.merge({col:colCount+2,row:rowCount},{col:colCount+7,row:rowCount});
              sheet.set(colCount+2, rowCount, client[0].name || " ");

              sheet.merge({col:colCount+8,row:rowCount},{col:colCount+12,row:rowCount});
              sheet.set(colCount+8, rowCount, '');

              rowCount++;
              colCount = firstColumn;
              sheet.merge({col:colCount,row:rowCount},{col:colCount+1,row:rowCount});
              sheet.set(colCount, rowCount, projectInfo[2]);
              sheet.font(colCount, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
              
              sheet.merge({col:colCount+2,row:rowCount},{col:colCount+7,row:rowCount});
              sheet.set(colCount+2, rowCount, pmc[0].name || " ");

              sheet.merge({col:colCount+8,row:rowCount},{col:colCount+9,row:rowCount});
              sheet.set(colCount+8,rowCount,"NDT Agency");

              sheet.merge({col:colCount+10,row:rowCount},{col:colCount+12,row:rowCount});
              sheet.set(colCount+10, rowCount, projectDetails.ndtagency);

              rowCount++;
              colCount = firstColumn;
              sheet.merge({col:colCount,row:rowCount},{col:colCount+1,row:rowCount});
              sheet.set(colCount, rowCount, projectInfo[3]);
              sheet.font(colCount, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
              
              sheet.merge({col:colCount+2,row:rowCount},{col:colCount+7,row:rowCount});
              sheet.set(colCount+2, rowCount, contractor[0].name || " ");

              sheet.merge({col:colCount+8,row:rowCount},{col:colCount+9,row:rowCount});
              sheet.set(colCount+8, rowCount, projectInfo[4]);
              sheet.font(colCount+8, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});

              sheet.merge({col:colCount+10,row:rowCount},{col:colCount+12,row:rowCount});
              sheet.set(colCount+10, rowCount, ' ');

              rowCount++;
              colCount = firstColumn;
              sheet.merge({col:colCount,row:rowCount},{col:colCount+1,row:rowCount});
              sheet.set(colCount, rowCount, projectInfo[5]);
              sheet.font(colCount, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
              
              sheet.merge({col:colCount+2,row:rowCount},{col:colCount+7,row:rowCount});
              sheet.set(colCount+2, rowCount, details["Reference standard"]);

              sheet.merge({col:colCount+8,row:rowCount},{col:colCount+9,row:rowCount});
              sheet.set(colCount+8, rowCount, dateRange.reportNo?'':projectInfo[6]);
              sheet.font(colCount+8, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});

              sheet.merge({col:colCount+10,row:rowCount},{col:colCount+12,row:rowCount});
              sheet.set(colCount+10, rowCount, dateRange.reportNo?'':reportNo);

              rowCount++;
              colCount = firstColumn;
              sheet.merge({col:colCount,row:rowCount},{col:colCount+1,row:rowCount});
              sheet.set(colCount, rowCount, projectInfo[7]);
              sheet.font(colCount, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
              
              sheet.merge({col:colCount+2,row:rowCount},{col:colCount+7,row:rowCount});
              sheet.set(colCount+2, rowCount, details["Radiation source"]);

              sheet.merge({col:colCount+8,row:rowCount},{col:colCount+9,row:rowCount});
              sheet.set(colCount+8, rowCount, projectInfo[8]);
              sheet.font(colCount+8, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});

              sheet.merge({col:colCount+10,row:rowCount},{col:colCount+12,row:rowCount});
              sheet.set(colCount+10, rowCount, date);

              rowCount++;
              colCount = firstColumn;
              sheet.merge({col:colCount,row:rowCount},{col:colCount+1,row:rowCount});
              sheet.set(colCount, rowCount, projectInfo[9]);
              sheet.font(colCount, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
              
              sheet.merge({col:colCount+2,row:rowCount},{col:colCount+7,row:rowCount});
              sheet.set(colCount+2, rowCount, details["Film Type"]);

              sheet.merge({col:colCount+8,row:rowCount},{col:colCount+9,row:rowCount});
              sheet.set(colCount+8, rowCount, projectInfo[10]);
              sheet.font(colCount+8, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});

              sheet.merge({col:colCount+10,row:rowCount},{col:colCount+12,row:rowCount});
              sheet.set(colCount+10, rowCount, details["WPS No"]);

              rowCount++;
              colCount = firstColumn;
              sheet.merge({col:colCount,row:rowCount},{col:colCount+1,row:rowCount});
              sheet.set(colCount, rowCount, projectInfo[11]);
              sheet.font(colCount, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
              
              sheet.merge({col:colCount+2,row:rowCount},{col:colCount+7,row:rowCount});
              sheet.set(colCount+2, rowCount, details["Type of Panetrameter"]);

              sheet.merge({col:colCount+8,row:rowCount},{col:colCount+9,row:rowCount});
              sheet.set(colCount+8, rowCount, projectInfo[12]);
              sheet.font(colCount+8, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});

              sheet.merge({col:colCount+10,row:rowCount},{col:colCount+12,row:rowCount});
              sheet.set(colCount+10, rowCount, "2 to 3.5");

              rowCount++;
              colCount = firstColumn;
              sheet.merge({col:colCount,row:rowCount},{col:colCount+1,row:rowCount});
              sheet.set(colCount, rowCount, projectInfo[13]);
              sheet.font(colCount, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
              
              sheet.merge({col:colCount+2,row:rowCount},{col:colCount+7,row:rowCount});
              sheet.set(colCount+2, rowCount, details["Sensitivity"]);

              sheet.merge({col:colCount+8,row:rowCount},{col:colCount+9,row:rowCount});
              sheet.set(colCount+8, rowCount, projectInfo[14]);
              sheet.font(colCount+8, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});

              sheet.merge({col:colCount+10,row:rowCount},{col:colCount+12,row:rowCount});
              sheet.set(colCount+10, rowCount, 'DWSI');

              rowCount++;
              colCount = firstColumn;
              sheet.merge({col:colCount,row:rowCount},{col:colCount+1,row:rowCount});
              sheet.set(colCount, rowCount, projectInfo[15]);
              sheet.font(colCount, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
              
              sheet.merge({col:colCount+2,row:rowCount},{col:colCount+7,row:rowCount});
              sheet.set(colCount+2, rowCount,  pipeSpec);

              sheet.merge({col:colCount+8,row:rowCount},{col:colCount+12,row:rowCount});
              sheet.set(colCount+8, rowCount, '');


              rowCount++;
              colCount = firstColumn;
              sheet.merge({col:colCount,row:rowCount},{col:colCount+12,row:rowCount});
              sheet.set(colCount, rowCount, '');
              // callback(workbook);

              rowCount++;
              colCount = firstColumn;
              async.forEachSeries(labels1, function(label, nextLabel) {
                sheet.font(count, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
                sheet.wrap(count, rowCount, 'true');
                sheet.width(count, 20);
                sheet.align(count, rowCount, 'center');
                sheet.valign(count, rowCount, 'center');
                count++;
                nextLabel();
              }, function(err1) {
                //Headers line 1
                colCount = firstColumn;
                sheet.set(colCount, rowCount, "Sr. No.");
                sheet.align(colCount,rowCount,'center');
        
                sheet.merge({col:colCount+1,row:rowCount},{col:colCount+2,row:rowCount});
                sheet.set(colCount+1, rowCount, "Joint No.");
                sheet.align(colCount+1,rowCount,'center');

                sheet.merge({col:colCount+3,row:rowCount},{col:colCount+4,row:rowCount});
                sheet.set(colCount+3, rowCount, "Segment");
                sheet.align(colCount+3,rowCount,'center');

                sheet.merge({col:colCount+5,row:rowCount},{col:colCount+6,row:rowCount});
                sheet.set(colCount+5, rowCount, "Welder No.");
                sheet.align(colCount+5,rowCount,'center');

                sheet.merge({col:colCount+7,row:rowCount},{col:colCount+10,row:rowCount});
                sheet.set(colCount+7, rowCount, "Observations");              
                sheet.align(colCount+7,rowCount,'center');

                sheet.merge({col:colCount+11,row:rowCount},{col:colCount+12,row:rowCount});
                sheet.set(colCount+11, rowCount, "Type of Repair");
        
        
                //Headers line 2
                // rowCount++;
                // colCount = firstColumn;
                // sheet.set(colCount, rowCount, labels2[0]);
                // sheet.set(colCount+1, rowCount, labels2[1]);
                // sheet.set(colCount+2, rowCount, labels2[2]);
                // sheet.set(colCount+3, rowCount, labels2[3]);
                // sheet.set(colCount+4, rowCount, labels2[4]);
                // sheet.set(colCount+5, rowCount, labels2[5]);
                // sheet.set(colCount+6, rowCount, labels2[6]);
                // sheet.set(colCount+7, rowCount, labels2[7]);
                // sheet.set(colCount+8, rowCount, labels2[8]);
                // sheet.set(colCount+9, rowCount, labels2[9]);
                // sheet.set(colCount+10, rowCount, labels2[10]);
                // sheet.set(colCount+11, rowCount, labels2[11]);
              
                rowCount++;
                colCount = firstColumn;
                let recordCount = 1;
                async.forEachSeries(excelData, function(excelRecord, nextRecord) {
                  let record = excelRecord;
                  var Observations = [];
                  if (record[commonFun.radiographyWidgets.observationInABSegment])
                      Observations.push(record[commonFun.radiographyWidgets.observationInABSegment])
                  if (record[commonFun.radiographyWidgets.observationInBCSegment])
                      Observations.push(record[commonFun.radiographyWidgets.observationInBCSegment])
                  if (record[commonFun.radiographyWidgets.observationInCDSegment])
                      Observations.push(record[commonFun.radiographyWidgets.observationInCDSegment])
                  if (record[commonFun.radiographyWidgets.observationInDASegment])
                      Observations.push(record[commonFun.radiographyWidgets.observationInDASegment])
                  // console.log(record)
                  // Records
                  sheet.set(colCount, rowCount, recordCount);
                  sheet.merge({col:colCount+1,row:rowCount},{col:colCount+2,row:rowCount});
                  sheet.set(colCount+1, rowCount, record[commonFun.radiographyWidgets.weldJointNumber]);
                  sheet.merge({col:colCount+3,row:rowCount},{col:colCount+4,row:rowCount});
                  sheet.set(colCount+3, rowCount, record[commonFun.radiographyWidgets.segment]?record[commonFun.radiographyWidgets.segment].toString():"");
                  sheet.merge({col:colCount+5,row:rowCount},{col:colCount+6,row:rowCount});
                  sheet.set(colCount+5, rowCount, record[commonFun.radiographyWidgets.welderNo].toString());
                  sheet.merge({col:colCount+7,row:rowCount},{col:colCount+10,row:rowCount});
                  sheet.set(colCount+7, rowCount, Observations.toString());
                  sheet.merge({col:colCount+11,row:rowCount},{col:colCount+12,row:rowCount});
                  sheet.set(colCount+11, rowCount, record[commonFun.radiographyWidgets.typeOfRepair]);
                  for(let i=firstColumn;i <= firstColumn+12; i++) {
                    sheet.align(i, rowCount, 'center');
                  }
                  rowCount++;
                  recordCount++;
                  nextRecord();
                  
                }, function(err2){
                  colCount = firstColumn;
                  sheet.merge({col:colCount,row:rowCount},{col:colCount+12,row:rowCount});
                  sheet.set(colCount, rowCount, 'PROGRESS');
                  sheet.font(colCount, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});

                  rowCount++;
                  colCount = firstColumn;
                  
                  sheet.merge({col:colCount,row:rowCount},{col:colCount+3,row:rowCount});
                  sheet.set(colCount, rowCount, ' ');
                  sheet.align(colCount, rowCount, 'center');
                  sheet.font(colCount, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
        
                  sheet.merge({col:colCount+4,row:rowCount},{col:colCount+6,row:rowCount});
                  sheet.set(colCount+4, rowCount, dateRange.today);
                  sheet.align(colCount+4, rowCount, 'center');
                  sheet.font(colCount+4, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
        
                  sheet.merge({col:colCount+7,row:rowCount},{col:colCount+9,row:rowCount});
                  sheet.set(colCount+7, rowCount, dateRange.previous);
                  sheet.align(colCount+7, rowCount, 'center');
                  sheet.font(colCount+7, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
        
                  sheet.merge({col:colCount+10,row:rowCount},{col:colCount+12,row:rowCount});
                  sheet.set(colCount+10, rowCount, 'CUMULATIVE');
                  sheet.align(colCount+10, rowCount, 'center');
                  sheet.font(colCount+10, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
        
                  
                  rowCount++;
                  colCount = firstColumn;
                  
                  sheet.merge({col:colCount,row:rowCount},{col:colCount+3,row:rowCount});
                  sheet.set(colCount, rowCount, 'ACCEPTED JOINT (Nos)');
                  sheet.font(colCount, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
        
                  sheet.merge({col:colCount+4,row:rowCount},{col:colCount+6,row:rowCount});
                  sheet.set(colCount+4, rowCount, todayProgress);
                  sheet.align(colCount+4, rowCount, 'center');
        
                  sheet.merge({col:colCount+7,row:rowCount},{col:colCount+9,row:rowCount});
                  sheet.set(colCount+7, rowCount, previousProgress);
                  sheet.align(colCount+7, rowCount, 'center');
        
                  sheet.merge({col:colCount+10,row:rowCount},{col:colCount+12,row:rowCount});
                  sheet.set(colCount+10, rowCount, totalProgress);
                  sheet.align(colCount+10, rowCount, 'center');
        
                  rowCount++;
                  colCount = firstColumn;
                  
                  sheet.merge({col:colCount,row:rowCount},{col:colCount+3,row:rowCount});
                  sheet.set(colCount, rowCount, 'REPAIR JOINT (Nos)');
                  sheet.font(colCount, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
        
                  sheet.merge({col:colCount+4,row:rowCount},{col:colCount+6,row:rowCount});
                  sheet.set(colCount+4, rowCount, todayRepairProgress);
                  sheet.align(colCount+4, rowCount, 'center');
        
                  sheet.merge({col:colCount+7,row:rowCount},{col:colCount+9,row:rowCount});
                  sheet.set(colCount+7, rowCount, previousRepairProgress);
                  sheet.align(colCount+7, rowCount, 'center');
        
                  sheet.merge({col:colCount+10,row:rowCount},{col:colCount+12,row:rowCount});
                  sheet.set(colCount+10, rowCount, totalRepairProgress);
                  sheet.align(colCount+10, rowCount, 'center');
        
                  rowCount++;
                  colCount = firstColumn;
                  
                  sheet.merge({col:colCount,row:rowCount},{col:colCount+3,row:rowCount});
                  sheet.set(colCount, rowCount, 'REPAIR ACCEPTED JOINT(Nos)');
                  sheet.font(colCount, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});

                  sheet.merge({col:colCount+4,row:rowCount},{col:colCount+6,row:rowCount});
                  sheet.set(colCount+4, rowCount, todayRepairAcceptProgress);
                  sheet.align(colCount+4, rowCount, 'center');
        
                  sheet.merge({col:colCount+7,row:rowCount},{col:colCount+9,row:rowCount});
                  sheet.set(colCount+7, rowCount, previousRepairAcceptProgress);
                  sheet.align(colCount+7, rowCount, 'center');
        
                  sheet.merge({col:colCount+10,row:rowCount},{col:colCount+12,row:rowCount});
                  sheet.set(colCount+10, rowCount, totalRepairAcceptProgress);
                  sheet.align(colCount+10, rowCount, 'center');
        
                  // data['reportName'] = 'Radiography';
                  // if(dateRange.reportNo) {
                  //   excelConstants.saveReportNumber(data, function() {
                  //     callback(workbook);
                  //   })
                  // } else {
                    getSignatures(projectDetails,excelData, function (contractorSign, clientSign) {
                      console.log((contractorSign+"cs"+clientSign+"clSign"));
                      rowCount++;
                      colCount = firstColumn;
                      sheet.merge({col:colCount,row:rowCount},{col:colCount+6,row:rowCount});
                      sheet.set(colCount, rowCount, 'Contractor');
                      sheet.align(colCount, rowCount, 'center');
                      sheet.font(colCount, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
                      colCount = colCount+7;
                      sheet.merge({col:colCount,row:rowCount},{col:colCount+5,row:rowCount});
                      sheet.set(colCount, rowCount, 'Execution Partner');
                      sheet.align(colCount, rowCount, 'center');
                      sheet.font(colCount, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            

                      rowCount++;
                      colCount = firstColumn;
                      sheet.set(colCount,rowCount, 'Sign');
                      sheet.font(colCount, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
                      colCount++;
                      sheet.merge({col:colCount,row:rowCount},{col:colCount+5,row:rowCount});
                      sheet.set(colCount,rowCount,contractorSign);
                      sheet.align(colCount,rowCount,'center');
                      colCount = colCount+6;
                      sheet.merge({col:colCount,row:rowCount},{col:colCount+5,row:rowCount});
                      sheet.set(colCount,rowCount,clientSign);
                      sheet.align(colCount,rowCount,'center');


                      rowCount++;
                      colCount = firstColumn;
                      sheet.set(colCount,rowCount, 'Name');
                      sheet.font(colCount, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
                      colCount++;
                      sheet.merge({col:colCount,row:rowCount},{col:colCount+5,row:rowCount});
                      sheet.set(colCount,rowCount,pmc[0].name || " ");
                      sheet.align(colCount,rowCount,'center');
                      colCount = colCount+6;
                      sheet.merge({col:colCount,row:rowCount},{col:colCount+5,row:rowCount});
                      sheet.set(colCount,rowCount,client[0].name || " ");
                      sheet.align(colCount,rowCount,'center');


                      rowCount++;
                      colCount = firstColumn;
                      sheet.set(colCount,rowCount, 'Date');
                      sheet.font(colCount, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
                      colCount++;
                      sheet.merge({col:colCount,row:rowCount},{col:colCount+5,row:rowCount});
                      sheet.set(colCount,rowCount,dateRange.vendorDate);
                      sheet.align(colCount,rowCount,'center');
                      colCount = colCount+6;
                      sheet.merge({col:colCount,row:rowCount},{col:colCount+5,row:rowCount});
                      sheet.set(colCount,rowCount,dateRange.vendorDate);
                      sheet.align(colCount,rowCount,'center');

                      // excelConstants.saveReportNumber(data, function() {
                        callback(workbook);
                      // })
                    })
                  // }
                  
                  // data['reportName'] = 'Radiography';
                  // excelConstants.saveReportNumber(data, function() {
                  //   callback(workbook);
                  // })
                })
              });
            })
          })
        })
      } 
      else if(excelData.message && (data.type=="mail" || data.type=="download")) {
        callback({message:commonFun.messages.noDataFound,status:commonFun.statusCodes.noDataStatusCode});
      }   
      else {
        callback(workbook);
      }
        
    });
}

async function getSignatures(projectDetails,  records, callback) {
  try {
    await client.connect();
    const db = client.db("AGPTRIAL");
    var vendors = await db.collection('Vendors').find({
      _id: { $in: [ObjectId.createFromHexString(projectDetails.contractorno[0]._id), ObjectId.createFromHexString(projectDetails.clientno[0]._id)] }
    }).toArray();
    vendors=JSON.parse(JSON.stringify(vendors))
    var contractorSign;
    var clientSign;
    if (vendors.length) {
      const contractorIndex = vendors.findIndex(vendor => vendor._id===(projectDetails.contractorno[0]._id));
      const clientIndex = vendors.findIndex(vendor => vendor._id===(projectDetails.clientno[0]._id));
      getContractorSign(contractorIndex,vendors,function(contractorSignature) {
        contractorSign = contractorSignature;
        getClientSign(clientIndex,vendors,function(clientSignature) {
            clientSign = clientSignature;
            callback(contractorSign, clientSign);
        })
      })
    } else {
      callback("", "");
    }
  } catch (err) {
    console.error('Error fetching signatures:', err);
    callback("", "");
  }
}


function getContractorSign(contractorIndex,vendors,callback) {
  let contractorSign;
  if(contractorIndex !=-1) {
      var imagePath = vendors[contractorIndex].img;
      commonFunctions.getSignatureFromStore(imagePath, function (contractorSignature) {
          if (contractorSignature == "N/A") {
              contractorSign = "";
          } else {
              contractorSign = "Digitally signed";
          }
          callback(contractorSign);
      })
  } else {
      contractorSign = "Digitally signed";
      callback(contractorSign);
  }
}

function getClientSign(clientIndex,vendors,callback) {
  let clientSign;
  if(clientIndex != -1) {
      var imagePath = vendors[clientIndex].img;
      commonFunctions.getSignatureFromStore(imagePath, function (clientSignature) {
          if (clientSignature == "N/A") {
              clientSign = "";
          } else {
              clientSign = "Digitally signed"
          }          
          callback(clientSign);
      })      
  } else {
      clientSign = "Digitally signed";
      callback(clientSign);
  }
}

function getNdtAgencySign(recordId,fieldId,timestamp,callback) {
  let ndtSign;
  if(timestamp) {
    commonFunctions.getImageFromGridfsbyTimestamp(recordId,fieldId,timestamp,function(ndtSignature) {
      if(ndtSignature == "N/A") {
        ndtSign = "";
        callback(ndtSign);
      } else {
        ndtSign =  "Digitally signed";
        callback(ndtSign);
      }
    })
  } else {
    ndtSign = "";
    callback(ndtSign);    
  }
}

module.exports = {
    generateReport: generateReport
}