var async = require('async');
var excelConstants = require('../MainFiles/excelConstants');
var commonFunc = require('../MainFiles/form');
const { MongoClient } = require("mongodb");
const { ObjectId } = require('bson');
// const uri = "mongodb://Amiya:Amiya1999@74.225.222.62:27017/";
const uri = "mongodb+srv://azure:omJdbFpGU5RJBqQm@cluster1.qbami.mongodb.net/?retryWrites=true&w=majority&appName=Cluster1";
const client = new MongoClient(uri, { useNewUrlParser: true, useUnifiedTopology: true });
// var Vendors = require('../../ThinkGasCustomizations/thinkgas-module/thinkgas-vendors/models/vendors');
var commonFunctions = require('../commonFunction/commonPdfFunction');
var firstRow = 2;
var firstColumn = 2;
var dateRange;

var generateReport = function(workbook,data, projectDetails, callback) {
    excelConstants.fetchReportsData(data,"Ultrasonic",function(excelData) {
      excelData=JSON.parse(JSON.stringify(excelData));
      if(Array.isArray(excelData) && excelData.length) {
          data['formid'] = commonFunc.forms.Ultrasonic.formId;
          data['reportName'] = commonFunc.reportNames.ultrasonic;
          var columnWidths = {
              sno : 20,
              identification : 20,
              jointNo : 20,
              welderNo : 20,
              extentOfExamination : 20,
              surfaceExamination : 20,
              segmentLength : 20,
              technique : 20,
              examinationDate : 20,
              observations : 20,
              results : 20
            }
            dateRange = excelConstants.dateRangeCalculation(data);
            excelConstants.fetchReportNumber(data,function(reportNo) {
              if(dateRange.reportNo)
                reportNo = "";
              var innerBorder = 'thin';
              var outerBorder = 'medium';
              var rowCount = firstRow;
              var colCount = firstColumn;
              var today = new Date();
              var date = today.getDate()+'-'+(today.getMonth()+1)+'-'+today.getFullYear();
              var sheet = workbook.createSheet(commonFunc.ultrasonicWidgetLabels.sheetName, 11+firstColumn, excelData.length+15+firstRow);

              // column widths
              sheet.width(colCount++,columnWidths.sno);
              sheet.width(colCount++,columnWidths.identification);
              sheet.width(colCount++,columnWidths.jointNo);
              sheet.width(colCount++,columnWidths.welderNo);
              sheet.width(colCount++,columnWidths.extentOfExamination);
              sheet.width(colCount++,columnWidths.surfaceExamination);
              sheet.width(colCount++,columnWidths.segmentLength);
              sheet.width(colCount++,columnWidths.technique);
              sheet.width(colCount++,columnWidths.examinationDate);
              sheet.width(colCount++,columnWidths.observations);
              sheet.width(colCount++,columnWidths.results);

              // Project Details
              colCount = firstColumn;
              sheet.merge({col:colCount,row:rowCount},{col:colCount+1,row:rowCount});
              sheet.set(colCount, rowCount, '');
              sheet.border(colCount,rowCount,{left:outerBorder,top:outerBorder,bottom:innerBorder});
              sheet.border(colCount+1,rowCount,{top:outerBorder,right:innerBorder,bottom:innerBorder});
              colCount = colCount+2;
              sheet.merge({col:colCount,row:rowCount},{col:colCount+6,row:rowCount});
              sheet.font(colCount, rowCount, {name:'Calibri',sz:'20',family:'3',scheme:'-',bold:'true'});
              sheet.set(colCount, rowCount, commonFunc.ultrasonicWidgetLabels.heading);
              sheet.align(colCount, rowCount, 'center');
              sheet.valign(colCount, rowCount, 'center');
              sheet.border(colCount,rowCount,{left:innerBorder,top:outerBorder,bottom:innerBorder});
              for(var i=colCount+1;i<=colCount+5;i++) {
              sheet.border(i,rowCount,{top:outerBorder,bottom:innerBorder});
              }
              sheet.border(colCount+6,rowCount,{top:outerBorder,right:innerBorder,bottom:innerBorder});
              sheet.height(rowCount, 60);
              colCount = colCount + 7;
              sheet.merge({col:colCount,row:rowCount},{col:colCount+1,row:rowCount});
              sheet.set(colCount,rowCount,'');
              sheet.border(colCount,rowCount,{left:innerBorder,top:outerBorder,bottom:innerBorder});
              sheet.border(colCount+1,rowCount,{top:outerBorder,right:outerBorder,bottom:innerBorder});

              rowCount++;
              colCount = firstColumn;
              sheet.merge({col:colCount,row:rowCount},{col:colCount+1,row:rowCount});
              sheet.set(colCount,rowCount,commonFunc.ultrasonicWidgetLabels.projectName);
              sheet.border(colCount,rowCount,{left:outerBorder,top:innerBorder,bottom:innerBorder});
              sheet.border(colCount+1,rowCount,{top:innerBorder,right:innerBorder,bottom:innerBorder});
              sheet.font(colCount, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
              colCount = colCount+2;
              sheet.merge({col:colCount,row:rowCount},{col:colCount+4,row:rowCount});
              sheet.set(colCount,rowCount,projectDetails.name);
              sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,bottom:innerBorder});
              for(var i=colCount+1;i<=colCount+3;i++) {
                sheet.border(i,rowCount,{top:innerBorder,bottom:innerBorder});
              }
              sheet.border(colCount+4,rowCount,{top:innerBorder,right:innerBorder,bottom:innerBorder});
              colCount = colCount + 5;                
              sheet.merge({col:colCount,row:rowCount},{col:colCount+1,row:rowCount});
              sheet.set(colCount,rowCount,commonFunc.ultrasonicWidgetLabels.ndtAgency);
              sheet.font(colCount, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
              sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,bottom:innerBorder});
              sheet.border(colCount+1,rowCount,{top:innerBorder,right:innerBorder,bottom:innerBorder});
              colCount = colCount+2;
              sheet.merge({col:colCount,row:rowCount},{col:colCount+1,row:rowCount});
              sheet.set(colCount,rowCount,projectDetails.ndtagency?projectDetails.ndtagency:"");
              sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,bottom:innerBorder});
              sheet.border(colCount+1,rowCount,{top:innerBorder,right:outerBorder,bottom:innerBorder});

              rowCount++;
              colCount = firstColumn;
              sheet.merge({col:colCount,row:rowCount},{col:colCount+1,row:rowCount});
              sheet.set(colCount,rowCount,commonFunc.ultrasonicWidgetLabels.client);
              sheet.border(colCount,rowCount,{left:outerBorder,top:innerBorder,bottom:innerBorder});
              sheet.border(colCount+1,rowCount,{top:innerBorder,right:innerBorder,bottom:innerBorder});
              sheet.font(colCount, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
              colCount = colCount+2;
              if(dateRange.reportNo) {
                sheet.merge({col:colCount,row:rowCount},{col:colCount+8,row:rowCount});
                sheet.set(colCount,rowCount,projectDetails.clientno[0].name);
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,bottom:innerBorder});
                for(var i=colCount+1;i<=colCount+7;i++) {
                  sheet.border(i,rowCount,{top:innerBorder,bottom:innerBorder});
                }
                sheet.border(colCount+8,rowCount,{top:innerBorder,right:outerBorder,bottom:innerBorder});
              } else {
                sheet.merge({col:colCount,row:rowCount},{col:colCount+4,row:rowCount});
                sheet.set(colCount,rowCount,projectDetails.clientno[0].name);
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,bottom:innerBorder});
                for(var i=colCount+1;i<=colCount+3;i++) {
                  sheet.border(i,rowCount,{top:innerBorder,bottom:innerBorder});
                }
                sheet.border(colCount+4,rowCount,{top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount = colCount + 5;
                sheet.merge({col:colCount,row:rowCount},{col:colCount+1,row:rowCount});
                sheet.set(colCount,rowCount,commonFunc.ultrasonicWidgetLabels.reportNo);
                sheet.font(colCount, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,bottom:innerBorder});
                sheet.border(colCount+1,rowCount,{top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount = colCount+2;
                sheet.merge({col:colCount,row:rowCount},{col:colCount+1,row:rowCount});
                sheet.set(colCount,rowCount,reportNo);
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,bottom:innerBorder});
                sheet.border(colCount+1,rowCount,{top:innerBorder,right:outerBorder,bottom:innerBorder});
              }

              rowCount++;
              colCount = firstColumn;
              sheet.merge({col:colCount,row:rowCount},{col:colCount+1,row:rowCount});
              sheet.set(colCount,rowCount,commonFunc.ultrasonicWidgetLabels.pmc);
              sheet.border(colCount,rowCount,{left:outerBorder,top:innerBorder,bottom:innerBorder});
              sheet.border(colCount+1,rowCount,{top:innerBorder,right:innerBorder,bottom:innerBorder});
              sheet.font(colCount, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
              colCount = colCount+2;
              sheet.merge({col:colCount,row:rowCount},{col:colCount+4,row:rowCount});
              sheet.set(colCount,rowCount,projectDetails.pmcno[0].name);
              sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,bottom:innerBorder});
              for(var i=colCount+1;i<=colCount+3;i++) {
                sheet.border(i,rowCount,{top:innerBorder,bottom:innerBorder});
              }
              sheet.border(colCount+4,rowCount,{top:innerBorder,right:innerBorder,bottom:innerBorder});
              colCount = colCount + 5;
              sheet.merge({col:colCount,row:rowCount},{col:colCount+1,row:rowCount});
              sheet.set(colCount,rowCount,commonFunc.ultrasonicWidgetLabels.date);
              sheet.font(colCount, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
              sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,bottom:innerBorder});
              sheet.border(colCount+1,rowCount,{top:innerBorder,right:innerBorder,bottom:innerBorder});
              colCount = colCount+2;
              sheet.merge({col:colCount,row:rowCount},{col:colCount+1,row:rowCount});
              var today = new Date();    
              var date = today.getDate()+'-'+(today.getMonth()+1)+'-'+today.getFullYear();
              sheet.set(colCount,rowCount,date);
              sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,bottom:innerBorder});
              sheet.border(colCount+1,rowCount,{top:innerBorder,right:outerBorder,bottom:innerBorder});

              rowCount++;
              colCount = firstColumn;
              sheet.merge({col:colCount,row:rowCount},{col:colCount+1,row:rowCount});
              sheet.set(colCount,rowCount,commonFunc.ultrasonicWidgetLabels.contractor);
              sheet.border(colCount,rowCount,{left:outerBorder,top:innerBorder,bottom:innerBorder});
              sheet.border(colCount+1,rowCount,{top:innerBorder,right:innerBorder,bottom:innerBorder});
              sheet.font(colCount, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
              colCount = colCount+2;
              sheet.merge({col:colCount,row:rowCount},{col:colCount+4,row:rowCount});
              sheet.set(colCount,rowCount,projectDetails.contractorno[0].name);
              sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,bottom:innerBorder});
              for(var i=colCount+1;i<=colCount+3;i++) {
                sheet.border(i,rowCount,{top:innerBorder,bottom:innerBorder});
              }
              sheet.border(colCount+4,rowCount,{top:innerBorder,right:innerBorder,bottom:innerBorder});
              colCount = colCount + 5;
              sheet.merge({col:colCount,row:rowCount},{col:colCount+1,row:rowCount});
              sheet.set(colCount,rowCount,commonFunc.ultrasonicWidgetLabels.wallThickness);
              sheet.font(colCount, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
              sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,bottom:innerBorder});
              sheet.border(colCount+1,rowCount,{top:innerBorder,right:innerBorder,bottom:innerBorder});
              colCount = colCount+2;
              sheet.merge({col:colCount,row:rowCount},{col:colCount+1,row:rowCount});
              sheet.set(colCount,rowCount,'');
              sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,bottom:innerBorder});
              sheet.border(colCount+1,rowCount,{top:innerBorder,right:outerBorder,bottom:innerBorder});

              rowCount++;
              colCount = firstColumn;
              sheet.merge({col:colCount,row:rowCount},{col:colCount+1,row:rowCount});
              sheet.set(colCount,rowCount,commonFunc.ultrasonicWidgetLabels.pipeDiameter);
              sheet.border(colCount,rowCount,{left:outerBorder,top:innerBorder,bottom:innerBorder});
              sheet.border(colCount+1,rowCount,{top:innerBorder,right:innerBorder,bottom:innerBorder});
              sheet.font(colCount, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
              colCount = colCount+2;
              sheet.merge({col:colCount,row:rowCount},{col:colCount+8,row:rowCount});
              sheet.set(colCount,rowCount,projectDetails.pipediameter);
              sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,bottom:innerBorder});
              for(var i=colCount+1;i<=colCount+7;i++) {
                sheet.border(i,rowCount,{top:innerBorder,bottom:innerBorder});
              }
              sheet.border(colCount+8,rowCount,{top:innerBorder,right:outerBorder,bottom:innerBorder});

              rowCount++;
              colCount = firstColumn;
              sheet.merge({col:colCount,row:rowCount},{col:colCount+1,row:rowCount});
              sheet.set(colCount,rowCount,commonFunc.ultrasonicWidgetLabels.searchUnitCable);
              sheet.border(colCount,rowCount,{left:outerBorder,top:innerBorder,bottom:innerBorder});
              sheet.border(colCount+1,rowCount,{top:innerBorder,right:innerBorder,bottom:innerBorder});
              sheet.font(colCount, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
              colCount = colCount+2;
              sheet.merge({col:colCount,row:rowCount},{col:colCount+1,row:rowCount});
              sheet.set(colCount,rowCount,'');
              sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,bottom:innerBorder});
              sheet.border(colCount+1,rowCount,{top:innerBorder,right:innerBorder,bottom:innerBorder});
              colCount = colCount + 2;
              sheet.set(colCount,rowCount,commonFunc.ultrasonicWidgetLabels.length);
              sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
              sheet.font(colCount, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
              colCount++;
              sheet.merge({col:colCount,row:rowCount},{col:colCount+1,row:rowCount});
              sheet.set(colCount,rowCount,'');
              sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,bottom:innerBorder});
              sheet.border(colCount+1,rowCount,{top:innerBorder,right:innerBorder,bottom:innerBorder});
              colCount = colCount + 2;
              sheet.merge({col:colCount,row:rowCount},{col:colCount+1,row:rowCount});
              sheet.set(colCount,rowCount,commonFunc.ultrasonicWidgetLabels.calibrationValidity);
              sheet.font(colCount, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
              sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,bottom:innerBorder});
              sheet.border(colCount+1,rowCount,{top:innerBorder,right:innerBorder,bottom:innerBorder});
              colCount = colCount+2;
              sheet.merge({col:colCount,row:rowCount},{col:colCount+1,row:rowCount});
              sheet.set(colCount,rowCount,'');
              sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,bottom:innerBorder});
              sheet.border(colCount+1,rowCount,{top:innerBorder,right:outerBorder,bottom:innerBorder});

              rowCount++;
              colCount = firstColumn;
              sheet.merge({col:colCount,row:rowCount},{col:colCount+1,row:rowCount});
              sheet.set(colCount,rowCount,commonFunc.ultrasonicWidgetLabels.calibrationBlockIdentification);
              sheet.border(colCount,rowCount,{left:outerBorder,top:innerBorder,bottom:innerBorder});
              sheet.border(colCount+1,rowCount,{top:innerBorder,right:innerBorder,bottom:innerBorder});
              sheet.font(colCount, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
              colCount = colCount+2;
              sheet.merge({col:colCount,row:rowCount},{col:colCount+4,row:rowCount});
              sheet.set(colCount,rowCount,'');
              sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,bottom:innerBorder});
              for(var i=colCount+1;i<=colCount+3;i++) {
                sheet.border(i,rowCount,{top:innerBorder,bottom:innerBorder});
              }
              sheet.border(colCount+4,rowCount,{top:innerBorder,right:innerBorder,bottom:innerBorder});
              colCount = colCount + 5;
              sheet.merge({col:colCount,row:rowCount},{col:colCount+1,row:rowCount});
              sheet.set(colCount,rowCount,commonFunc.ultrasonicWidgetLabels.blockCalibrationDate);
              sheet.font(colCount, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
              sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,bottom:innerBorder});
              sheet.border(colCount+1,rowCount,{top:innerBorder,right:innerBorder,bottom:innerBorder});
              colCount = colCount+2;
              sheet.merge({col:colCount,row:rowCount},{col:colCount+1,row:rowCount});
              sheet.set(colCount,rowCount,'');
              sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,bottom:innerBorder});
              sheet.border(colCount+1,rowCount,{top:innerBorder,right:outerBorder,bottom:innerBorder});

              rowCount++;
              colCount = firstColumn;
              sheet.merge({col:colCount,row:rowCount},{col:colCount+1,row:rowCount});
              sheet.set(colCount,rowCount,commonFunc.ultrasonicWidgetLabels.couplant);
              sheet.border(colCount,rowCount,{left:outerBorder,top:innerBorder,bottom:innerBorder});
              sheet.border(colCount+1,rowCount,{top:innerBorder,right:innerBorder,bottom:innerBorder});
              sheet.font(colCount, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
              colCount = colCount+2;
              sheet.merge({col:colCount,row:rowCount},{col:colCount+1,row:rowCount});
              sheet.set(colCount,rowCount,'');
              sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,bottom:innerBorder});
              sheet.border(colCount+1,rowCount,{top:innerBorder,right:innerBorder,bottom:innerBorder});
              colCount = colCount + 2;
              sheet.set(colCount,rowCount,commonFunc.ultrasonicWidgetLabels.applicationCode);
              sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
              sheet.font(colCount, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
              colCount++;
              sheet.merge({col:colCount,row:rowCount},{col:colCount+1,row:rowCount});
              sheet.set(colCount,rowCount,'');
              sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,bottom:innerBorder});
              sheet.border(colCount+1,rowCount,{top:innerBorder,right:innerBorder,bottom:innerBorder});
              colCount = colCount + 2;
              sheet.merge({col:colCount,row:rowCount},{col:colCount+1,row:rowCount});
              sheet.set(colCount,rowCount,commonFunc.ultrasonicWidgetLabels.specification);
              sheet.font(colCount, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
              sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,bottom:innerBorder});
              sheet.border(colCount+1,rowCount,{top:innerBorder,right:innerBorder,bottom:innerBorder});
              colCount = colCount+2;
              sheet.merge({col:colCount,row:rowCount},{col:colCount+1,row:rowCount});
              sheet.set(colCount,rowCount,'');
              sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,bottom:innerBorder});
              sheet.border(colCount+1,rowCount,{top:innerBorder,right:outerBorder,bottom:innerBorder});

              rowCount++;
              colCount = firstColumn;
              sheet.height(rowCount,30);
              sheet.set(colCount,rowCount,commonFunc.ultrasonicWidgetLabels.srNo);
              sheet.align(colCount,rowCount,'center');
              sheet.valign(colCount,rowCount,'center');
              sheet.wrap(colCount,rowCount,'true');
              sheet.border(colCount,rowCount,{left:outerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
              colCount++;
              sheet.set(colCount,rowCount,commonFunc.ultrasonicWidgetLabels.identification);
              sheet.align(colCount,rowCount,'center');
              sheet.valign(colCount,rowCount,'center');
              sheet.wrap(colCount,rowCount,'true');
              sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
              colCount++;
              sheet.set(colCount,rowCount,commonFunc.ultrasonicWidgetLabels.jointNo);
              sheet.align(colCount,rowCount,'center');
              sheet.valign(colCount,rowCount,'center');
              sheet.wrap(colCount,rowCount,'true');
              sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
              colCount++;
              sheet.set(colCount,rowCount,commonFunc.ultrasonicWidgetLabels.welderNo);
              sheet.align(colCount,rowCount,'center');
              sheet.valign(colCount,rowCount,'center');
              sheet.wrap(colCount,rowCount,'true');
              sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
              colCount++;
              sheet.set(colCount,rowCount,commonFunc.ultrasonicWidgetLabels.extentOfExamination);
              sheet.align(colCount,rowCount,'center');
              sheet.valign(colCount,rowCount,'center');
              sheet.wrap(colCount,rowCount,'true');
              sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
              colCount++;
              sheet.set(colCount,rowCount,commonFunc.ultrasonicWidgetLabels.surfaceExamination);
              sheet.align(colCount,rowCount,'center');
              sheet.valign(colCount,rowCount,'center');
              sheet.wrap(colCount,rowCount,'true');
              sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
              colCount++;
              sheet.set(colCount,rowCount,commonFunc.ultrasonicWidgetLabels.segmentLength);
              sheet.align(colCount,rowCount,'center');
              sheet.valign(colCount,rowCount,'center');
              sheet.wrap(colCount,rowCount,'true');
              sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
              colCount++;
              sheet.set(colCount,rowCount,commonFunc.ultrasonicWidgetLabels.technique);
              sheet.align(colCount,rowCount,'center');
              sheet.valign(colCount,rowCount,'center');
              sheet.wrap(colCount,rowCount,'true');
              sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
              colCount++;
              sheet.set(colCount,rowCount,commonFunc.ultrasonicWidgetLabels.examinationDate);
              sheet.align(colCount,rowCount,'center');
              sheet.valign(colCount,rowCount,'center');
              sheet.wrap(colCount,rowCount,'true');
              sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
              colCount++;
              sheet.set(colCount,rowCount,commonFunc.ultrasonicWidgetLabels.observations);
              sheet.align(colCount,rowCount,'center');
              sheet.valign(colCount,rowCount,'center');
              sheet.wrap(colCount,rowCount,'true');
              sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
              colCount++;
              sheet.set(colCount,rowCount,commonFunc.ultrasonicWidgetLabels.results);
              sheet.align(colCount,rowCount,'center');
              sheet.valign(colCount,rowCount,'center');
              sheet.wrap(colCount,rowCount,'true');
              sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:outerBorder,bottom:innerBorder});
              colCount++;
              let count = 0;
              async.forEachSeries(excelData,function(record,nextRecord) {
                let segments = [];
                let observations = [];
                if(record[commonFunc.ultrasonicWidgets.segmentLength1])
                  segments.push(record[commonFunc.ultrasonicWidgets.segmentLength1])
                if(record[commonFunc.ultrasonicWidgets.segmentLength2])
                  segments.push(record[commonFunc.ultrasonicWidgets.segmentLength2])
                if(record[commonFunc.ultrasonicWidgets.observationInABSegment])
                  observations.push(record[commonFunc.ultrasonicWidgets.observationInABSegment])
                if(record[commonFunc.ultrasonicWidgets.observationInBCSegment])
                  observations.push(record[commonFunc.ultrasonicWidgets.observationInBCSegment])
                if(record[commonFunc.ultrasonicWidgets.observationInCDSegment])
                  observations.push(record[commonFunc.ultrasonicWidgets.observationInCDSegment])
                if(record[commonFunc.ultrasonicWidgets.observationInDASegment])
                  observations.push(record[commonFunc.ultrasonicWidgets.observationInDASegment])
                if(segments.length == 2)
                  segments = segments[0]+" / "+segments[1];
                else
                  segments = segments[0];
                let examinationDate = record[commonFunc.ultrasonicWidgets.examinationDate];
                if(examinationDate) {
                  examinationDate = new Date(examinationDate);
                  examinationDate = examinationDate.getDate()+'-'+(examinationDate.getMonth()+1)+'-'+examinationDate.getFullYear();
                }
                count++;
                rowCount++;
                colCount = firstColumn;
                sheet.set(colCount,rowCount,count);
                sheet.align(colCount,rowCount,'center');
                sheet.valign(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:outerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,'');
                sheet.align(colCount,rowCount,'center');
                sheet.valign(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,record[commonFunc.ultrasonicWidgets.jointNumber]);
                sheet.align(colCount,rowCount,'center');
                sheet.valign(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,record[commonFunc.ultrasonicWidgets.welderNo]);
                sheet.align(colCount,rowCount,'center');
                sheet.valign(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,record[commonFunc.ultrasonicWidgets.extentOfExamination]);
                sheet.align(colCount,rowCount,'center');
                sheet.valign(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,record[commonFunc.ultrasonicWidgets.surfaceExamination]);
                sheet.align(colCount,rowCount,'center');
                sheet.valign(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,segments);
                sheet.align(colCount,rowCount,'center');
                sheet.valign(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,record[commonFunc.ultrasonicWidgets.technique]);
                sheet.align(colCount,rowCount,'center');
                sheet.valign(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,examinationDate);
                sheet.align(colCount,rowCount,'center');
                sheet.valign(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,observations.toString());
                sheet.align(colCount,rowCount,'center');
                sheet.valign(colCount,rowCount,'center');
                sheet.wrap(colCount,rowCount,'true');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                colCount++;
                sheet.set(colCount,rowCount,'');
                sheet.align(colCount,rowCount,'center');
                sheet.valign(colCount,rowCount,'center');
                sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:outerBorder,bottom:innerBorder});
                nextRecord();
              }, function(err) {
                // if(dateRange.reportNo) {
                //   sheet.border(firstColumn,rowCount,{left:outerBorder,top:innerBorder,right:innerBorder,bottom:outerBorder})
                //   for(var i=firstColumn+1;i<=firstColumn+9;i++) {
                //     sheet.border(i,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:outerBorder})
                //   }
                //   sheet.border(firstColumn+10,rowCount,{left:innerBorder,top:innerBorder,right:outerBorder,bottom:outerBorder})
                //   callback(workbook);
                // } else {
                  var today = new Date();
                  var date = today.getDate() + '-' + (today.getMonth() + 1) + '-' + today.getFullYear();
                  let client = projectDetails.clientno || " ";
                  let contractor = projectDetails.contractorno || " ";
                  getSignatures(projectDetails, function (contractorSign, clientSign) {
                    colCount = firstColumn;
                    rowCount++;
                    sheet.merge({col:colCount,row:rowCount},{col:colCount+10,row:rowCount});
                    sheet.set(colCount,rowCount,'');
                    sheet.border(colCount,rowCount,{left:outerBorder,top:innerBorder,bottom:innerBorder});
                    for(var i=colCount+1;i<=colCount+9;i++) {
                      sheet.border(i,rowCount,{top:innerBorder,bottom:innerBorder});
                    }
                    sheet.border(colCount+10,rowCount,{top:innerBorder,right:outerBorder,bottom:innerBorder});

                    colCount = firstColumn;
                    rowCount++;
                    sheet.merge({col:colCount,row:rowCount},{col:colCount+5,row:rowCount});
                    sheet.align(colCount,rowCount,'center');
                    sheet.set(colCount,rowCount,commonFunc.ultrasonicWidgetLabels.contractor);
                    sheet.border(colCount,rowCount,{left:outerBorder,top:innerBorder,bottom:innerBorder})
                    for(var i=colCount+1;i<=colCount+4;i++) {
                      sheet.border(i,rowCount,{top:innerBorder,bottom:innerBorder});
                    }
                    sheet.border(colCount+5,rowCount,{top:innerBorder,right:innerBorder,bottom:innerBorder});
                    colCount = colCount+6;
                    sheet.merge({col:colCount,row:rowCount},{col:colCount+4,row:rowCount});
                    sheet.align(colCount,rowCount,'center');
                    sheet.set(colCount,rowCount,commonFunc.ultrasonicWidgetLabels.client);
                    sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,bottom:innerBorder});
                    for(var i=colCount+1;i<=colCount+3;i++) {
                      sheet.border(i,rowCount,{top:innerBorder,bottom:innerBorder});
                    }
                    sheet.border(colCount+4,rowCount,{top:innerBorder,right:outerBorder,bottom:innerBorder});

                    colCount = firstColumn;
                    rowCount++;
                    sheet.set(colCount,rowCount,commonFunc.ultrasonicWidgetLabels.sign);
                    sheet.border(colCount,rowCount,{left:outerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                    colCount++;
                    sheet.merge({col:colCount,row:rowCount},{col:colCount+4,row:rowCount});
                    sheet.set(colCount,rowCount,contractorSign);
                    sheet.align(colCount,rowCount,'center');
                    sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,bottom:innerBorder});
                    for(var i=colCount+1;i<=colCount+3;i++) {
                      sheet.border(i,rowCount,{top:innerBorder,bottom:innerBorder})
                    }
                    sheet.border(colCount+4,rowCount,{top:innerBorder,right:innerBorder,bottom:innerBorder});
                    colCount = colCount + 5;
                    sheet.merge({col:colCount,row:rowCount},{col:colCount+4,row:rowCount});
                    sheet.set(colCount,rowCount,clientSign);
                    sheet.align(colCount,rowCount,'center');
                    sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,bottom:innerBorder});
                    for(var i=colCount+1;i<=colCount+3;i++) {
                      sheet.border(i,rowCount,{top:innerBorder,bottom:innerBorder})
                    }
                    sheet.border(colCount+4,rowCount,{top:innerBorder,right:outerBorder,bottom:innerBorder});

                    colCount = firstColumn;
                    rowCount++;
                    sheet.set(colCount,rowCount,commonFunc.ultrasonicWidgetLabels.name);
                    sheet.border(colCount,rowCount,{left:outerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
                    colCount++;
                    sheet.merge({col:colCount,row:rowCount},{col:colCount+4,row:rowCount});
                    sheet.set(colCount,rowCount,contractor[0].name || " ");
                    sheet.align(colCount,rowCount,'center');
                    sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,bottom:innerBorder});
                    for(var i=colCount+1;i<=colCount+3;i++) {
                      sheet.border(i,rowCount,{top:innerBorder,bottom:innerBorder})
                    }
                    sheet.border(colCount+4,rowCount,{top:innerBorder,right:innerBorder,bottom:innerBorder});
                    colCount = colCount + 5;
                    sheet.merge({col:colCount,row:rowCount},{col:colCount+4,row:rowCount});
                    sheet.set(colCount,rowCount,client[0].name || " ");
                    sheet.align(colCount,rowCount,'center');
                    sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,bottom:innerBorder});
                    for(var i=colCount+1;i<=colCount+3;i++) {
                      sheet.border(i,rowCount,{top:innerBorder,bottom:innerBorder})
                    }
                    sheet.border(colCount+4,rowCount,{top:innerBorder,right:outerBorder,bottom:innerBorder});

                    colCount = firstColumn;
                    rowCount++;
                    sheet.set(colCount,rowCount,commonFunc.ultrasonicWidgetLabels.date);
                    sheet.border(colCount,rowCount,{left:outerBorder,top:innerBorder,right:innerBorder,bottom:outerBorder});
                    colCount++;
                    sheet.merge({col:colCount,row:rowCount},{col:colCount+4,row:rowCount});
                    sheet.set(colCount,rowCount,dateRange.vendorDate);
                    sheet.align(colCount,rowCount,'center');
                    sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,bottom:outerBorder});
                    for(var i=colCount+1;i<=colCount+3;i++) {
                      sheet.border(i,rowCount,{top:innerBorder,bottom:outerBorder})
                    }
                    sheet.border(colCount+4,rowCount,{top:innerBorder,right:innerBorder,bottom:outerBorder});
                    colCount = colCount + 5;
                    sheet.merge({col:colCount,row:rowCount},{col:colCount+4,row:rowCount});
                    sheet.set(colCount,rowCount,dateRange.vendorDate);
                    sheet.align(colCount,rowCount,'center');
                    sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,bottom:outerBorder});
                    for(var i=colCount+1;i<=colCount+3;i++) {
                      sheet.border(i,rowCount,{top:innerBorder,bottom:outerBorder})
                    }
                    sheet.border(colCount+4,rowCount,{top:innerBorder,right:outerBorder,bottom:outerBorder});
                    // data['reportName'] = 'Ultrasonic';
                    // excelConstants.saveReportNumber(data, function() {
                      callback(workbook);
                    // })
                  })
                // }
              })
            })
      }  else if(excelData.message && (data.type=="mail" || data.type=="download")) {
        callback({message:commonFunc.messages.noDataFound,status:commonFunc.statusCodes.noDataStatusCode});
      } else {
        callback(workbook);
      }
    })
}


async function getSignatures(projectDetails, callback) {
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
module.exports = {
    generateReport : generateReport
}