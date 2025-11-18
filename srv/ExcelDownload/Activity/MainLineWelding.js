var async = require('async');
var excelConstants = require('../MainFiles/excelConstants');
var commonFunc = require('../MainFiles/form');
var commonFun = require('../MainFiles/form');
var firstRow = 2;
var firstColumn = 2;
var dateRange;

var generateReport = function(workbook,data, projectDetails, callback) {
    excelConstants.fetchWeldingData(data, function(excelData) {
      
      if(excelData.length) {
        data['reportName'] = commonFunc.reportNames.welding;
        data['formid'] = commonFunc.forms.Welding.formId;
        excelConstants.fetchActivityProgress(data, function(progress) {
          var todayProgress = 0;
          var previousProgress = 0;
          var totalProgress = 0;
          if(progress.length) {
            let today = progress[0].Today[0] || " ";
            let previous = progress[0].Previous[0] || " ";

            if(today.totalJoints)
            todayProgress = parseFloat(today.totalJoints);
            if(previous.totalJoints)
            previousProgress = parseFloat(previous.totalJoints);
          }
          totalProgress = todayProgress + previousProgress;
          dateRange = excelConstants.dateRangeCalculation(data);
          excelConstants.fetchReportNumber(data,function(reportNo) {
            if(dateRange.reportNo)
              reportNo = "";
            var columnWidths = {
              sno : 10,
              pipeNo : 20,
              heatNo : 20,
              coatingNo : 20,
              length : 15,
              bendDetail : 20,
              weldJointNumber : 20,
              fitupInspection : 15,
              welderId : 15,
              rootPass : 15,
              hotPass : 15,
              fillerPass : 15,
              capPass : 15,
              wpsNo : 20,
              remarks : 20
            }

            let pmc = projectDetails.pmcno || " ";
            let contractor = projectDetails.contractorno || " ";
            let client = projectDetails.clientno || " ";
            var today = new Date();
            var date = today.getDate()+'-'+(today.getMonth()+1)+'-'+today.getFullYear();

            var innerBorder = 'thin';
            var outerBorder = 'medium';
            var rowCount = firstRow;
            var colCount = firstColumn;
            // Create a new worksheet with 10 columns and 12 rows
            var sheet = workbook.createSheet(commonFunc.weldWidgetLabels.sheetName, 15+firstColumn, excelData.length+23+firstRow);

            sheet.merge({col:colCount,row:rowCount},{col:colCount+1,row:rowCount});
            sheet.set(colCount, rowCount, '');
            sheet.border(colCount,rowCount,{left:outerBorder,top:outerBorder,bottom:innerBorder});
            sheet.border(colCount+1,rowCount,{top:outerBorder,right:innerBorder,bottom:innerBorder});
            colCount = colCount+2;
            sheet.merge({col:colCount,row:rowCount},{col:colCount+10,row:rowCount});        
            sheet.font(colCount, rowCount, {name:'Calibri',sz:'20',family:'3',scheme:'-',bold:'true'});
            sheet.set(colCount, rowCount, commonFunc.weldWidgetLabels.heading);
            sheet.align(colCount, rowCount, 'center');
            sheet.valign(colCount, rowCount, 'center');
            sheet.border(colCount,rowCount,{left:innerBorder,top:outerBorder,bottom:innerBorder});
            for(var i=colCount+1;i<=colCount+9;i++) {
              sheet.border(i,rowCount,{top:outerBorder,bottom:innerBorder});
            }
            sheet.border(colCount+10,rowCount,{top:outerBorder,right:innerBorder,bottom:innerBorder});
            sheet.height(rowCount, 60);
            colCount = colCount + 11;
            sheet.merge({col:colCount,row:rowCount},{col:colCount+1,row:rowCount});
            sheet.set(colCount, rowCount, '');
            sheet.border(colCount,rowCount,{left:innerBorder,top:outerBorder,bottom:innerBorder});
            sheet.border(colCount+1,rowCount,{top:outerBorder,right:outerBorder,bottom:innerBorder});
      
            rowCount++;
            colCount = firstColumn;
            // sheet.font(1, 8, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.merge({col:colCount,row:rowCount},{col:colCount+14,row:rowCount});
            sheet.border(colCount,rowCount,{left:outerBorder,top:innerBorder,bottom:innerBorder});
            for(var i=colCount+1;i<=colCount+13;i++) {
              sheet.border(i,rowCount,{top:innerBorder,bottom:innerBorder});
            }
            sheet.border(colCount+14,rowCount,{top:innerBorder,right:outerBorder,bottom:innerBorder});


            // Project Details
            rowCount++;
            colCount = firstColumn;
            sheet.merge({col:colCount,row:rowCount},{col:colCount+1,row:rowCount});
            sheet.set(colCount, rowCount, commonFunc.weldWidgetLabels.projectName);
            sheet.font(colCount, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.border(colCount,rowCount,{left:outerBorder,top:innerBorder,bottom:innerBorder});
            sheet.border(colCount+1,rowCount,{top:innerBorder,right:innerBorder,bottom:innerBorder});
            colCount = colCount+2;
            sheet.merge({col:colCount,row:rowCount},{col:colCount+12,row:rowCount});
            sheet.set(colCount, rowCount, projectDetails.name);
            sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,bottom:innerBorder});
            for(var i=colCount+1;i<=colCount+11;i++) {
              sheet.border(i,rowCount,{top:innerBorder,bottom:innerBorder});
            }
            sheet.border(colCount+12,rowCount,{top:innerBorder,right:outerBorder,bottom:innerBorder});

            rowCount++;
            colCount = firstColumn;
            sheet.merge({col:colCount,row:rowCount},{col:colCount+1,row:rowCount});
            sheet.set(colCount, rowCount, commonFunc.weldWidgetLabels.client);
            sheet.font(colCount, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.border(colCount,rowCount,{left:outerBorder,top:innerBorder,bottom:innerBorder});
            sheet.border(colCount+1,rowCount,{top:innerBorder,right:innerBorder,bottom:innerBorder});
            colCount = colCount+2;
            sheet.merge({col:colCount,row:rowCount},{col:colCount+6,row:rowCount});
            sheet.set(colCount, rowCount, projectDetails.clientno[0].name);
            sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,bottom:innerBorder});
            for(var i=colCount+1;i<=colCount+5;i++) {
              sheet.border(i,rowCount,{top:innerBorder,bottom:innerBorder});
            }
            sheet.border(colCount+6,rowCount,{top:innerBorder,right:innerBorder,bottom:innerBorder});
            colCount = colCount+7;
            sheet.set(colCount,rowCount,commonFunc.weldWidgetLabels.docNo);
            sheet.font(colCount, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
            colCount++;
            sheet.merge({col:colCount,row:rowCount},{col:colCount+4,row:rowCount});
            sheet.set(colCount,rowCount,'');
            sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,bottom:innerBorder});
            for(var i=colCount+1;i<=colCount+3;i++) {
              sheet.border(i,rowCount,{top:innerBorder,bottom:innerBorder});
            }
            sheet.border(colCount+4,rowCount,{top:innerBorder,right:outerBorder,bottom:innerBorder});

            rowCount++;
            colCount = firstColumn;
            sheet.merge({col:colCount,row:rowCount},{col:colCount+1,row:rowCount});
            sheet.set(colCount, rowCount, commonFunc.weldWidgetLabels.pmc);
            sheet.font(colCount, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.border(colCount,rowCount,{left:outerBorder,top:innerBorder,bottom:innerBorder});
            sheet.border(colCount+1,rowCount,{top:innerBorder,right:innerBorder,bottom:innerBorder});
            colCount = colCount+2;
            sheet.merge({col:colCount,row:rowCount},{col:colCount+6,row:rowCount});
            sheet.set(colCount, rowCount, projectDetails.pmcno[0].name);
            sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,bottom:innerBorder});
            for(var i=colCount+1;i<=colCount+5;i++) {
              sheet.border(i,rowCount,{top:innerBorder,bottom:innerBorder});
            }
            sheet.border(colCount+6,rowCount,{top:innerBorder,right:innerBorder,bottom:innerBorder});
            colCount = colCount+7;
            sheet.set(colCount,rowCount,commonFunc.weldWidgetLabels.date);
            sheet.font(colCount, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
            colCount++;
            sheet.merge({col:colCount,row:rowCount},{col:colCount+4,row:rowCount});
            sheet.set(colCount,rowCount,date);
            sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,bottom:innerBorder});
            for(var i=colCount+1;i<=colCount+3;i++) {
              sheet.border(i,rowCount,{top:innerBorder,bottom:innerBorder});
            }
            sheet.border(colCount+4,rowCount,{top:innerBorder,right:outerBorder,bottom:innerBorder});

            rowCount++;
            colCount = firstColumn;
            sheet.merge({col:colCount,row:rowCount},{col:colCount+1,row:rowCount});
            sheet.set(colCount, rowCount, commonFunc.weldWidgetLabels.contractor);
            sheet.font(colCount, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.border(colCount,rowCount,{left:outerBorder,top:innerBorder,bottom:innerBorder});
            sheet.border(colCount+1,rowCount,{top:innerBorder,right:innerBorder,bottom:innerBorder});
            colCount = colCount+2;
            sheet.merge({col:colCount,row:rowCount},{col:colCount+6,row:rowCount});
            sheet.set(colCount, rowCount, projectDetails.contractorno[0].name);
            sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,bottom:innerBorder});
            for(var i=colCount+1;i<=colCount+5;i++) {
              sheet.border(i,rowCount,{top:innerBorder,bottom:innerBorder});
            }
            sheet.border(colCount+6,rowCount,{top:innerBorder,right:innerBorder,bottom:innerBorder});
            colCount = colCount+7;
            sheet.set(colCount,rowCount,dateRange.reportNo?'':commonFunc.weldWidgetLabels.reportNo);
            sheet.font(colCount, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
            colCount++;
            sheet.merge({col:colCount,row:rowCount},{col:colCount+4,row:rowCount});
            sheet.set(colCount,rowCount,reportNo);
            sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,bottom:innerBorder});
            for(var i=colCount+1;i<=colCount+3;i++) {
              sheet.border(i,rowCount,{top:innerBorder,bottom:innerBorder});
            }
            sheet.border(colCount+4,rowCount,{top:innerBorder,right:outerBorder,bottom:innerBorder});
        
            // Pipe Welding Details
            rowCount++;
            colCount = firstColumn;
            sheet.merge({col:colCount,row:rowCount},{col:colCount,row:rowCount+1});
            sheet.font(colCount, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.set(colCount,rowCount,commonFunc.weldWidgetLabels.sno);
            sheet.align(colCount,rowCount,'center');
            sheet.valign(colCount,rowCount,'center');
            sheet.width(colCount,columnWidths.sno);
            sheet.border(colCount,rowCount,{left:outerBorder,top:innerBorder,right:innerBorder});
            sheet.border(colCount,rowCount+1,{left:outerBorder,right:innerBorder,bottom:innerBorder});
            colCount++;
            sheet.merge({col:colCount,row:rowCount},{col:colCount,row:rowCount+1});
            sheet.set(colCount,rowCount,commonFunc.weldWidgetLabels.pipeNo);
            sheet.font(colCount, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.align(colCount,rowCount,'center');
            sheet.valign(colCount,rowCount,'center');
            sheet.width(colCount,columnWidths.pipeNo);
            sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder});
            sheet.border(colCount,rowCount+1,{left:innerBorder,right:innerBorder,bottom:innerBorder});
            colCount++;
            sheet.merge({col:colCount,row:rowCount},{col:colCount,row:rowCount+1});
            sheet.font(colCount, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.set(colCount,rowCount,commonFunc.weldWidgetLabels.heatNo);
            sheet.align(colCount,rowCount,'center');
            sheet.valign(colCount,rowCount,'center');
            sheet.width(colCount,columnWidths.heatNo);
            sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder});
            sheet.border(colCount,rowCount+1,{left:innerBorder,right:innerBorder,bottom:innerBorder});
            colCount++;
            sheet.merge({col:colCount,row:rowCount},{col:colCount,row:rowCount+1});
            sheet.font(colCount, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.set(colCount,rowCount,commonFunc.weldWidgetLabels.coatingNo);
            sheet.align(colCount,rowCount,'center');
            sheet.valign(colCount,rowCount,'center');
            sheet.width(colCount,columnWidths.coatingNo);
            sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder});
            sheet.border(colCount,rowCount+1,{left:innerBorder,right:innerBorder,bottom:innerBorder});
            colCount++;
            sheet.merge({col:colCount,row:rowCount},{col:colCount,row:rowCount+1});
            sheet.font(colCount, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.set(colCount,rowCount,commonFunc.weldWidgetLabels.length);
            sheet.align(colCount,rowCount,'center');
            sheet.valign(colCount,rowCount,'center');
            sheet.width(colCount,columnWidths.length);
            sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder});
            sheet.border(colCount,rowCount+1,{left:innerBorder,right:innerBorder,bottom:innerBorder});
            colCount++;
            sheet.merge({col:colCount,row:rowCount},{col:colCount,row:rowCount+1});
            sheet.font(colCount, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.set(colCount,rowCount,commonFunc.weldWidgetLabels.bendDetail);
            sheet.align(colCount,rowCount,'center');
            sheet.valign(colCount,rowCount,'center');
            sheet.width(colCount,columnWidths.bendDetail);
            sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder});
            sheet.border(colCount,rowCount+1,{left:innerBorder,right:innerBorder,bottom:innerBorder});
            colCount++;
            sheet.merge({col:colCount,row:rowCount},{col:colCount,row:rowCount+1});
            sheet.font(colCount, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.set(colCount,rowCount,commonFunc.weldWidgetLabels.weldJointNumber);
            sheet.align(colCount,rowCount,'center');
            sheet.valign(colCount,rowCount,'center');
            sheet.width(colCount,columnWidths.weldJointNumber);
            sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder});
            sheet.border(colCount,rowCount+1,{left:innerBorder,right:innerBorder,bottom:innerBorder});
            colCount++;
            sheet.merge({col:colCount,row:rowCount},{col:colCount,row:rowCount+1});
            sheet.font(colCount, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.set(colCount,rowCount,commonFunc.weldWidgetLabels.fitupInspection);
            sheet.align(colCount,rowCount,'center');
            sheet.valign(colCount,rowCount,'center');
            sheet.width(colCount,columnWidths.fitupInspection);
            sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder});
            sheet.border(colCount,rowCount+1,{left:innerBorder,right:innerBorder,bottom:innerBorder});
            colCount++;
            sheet.merge({col:colCount,row:rowCount},{col:colCount,row:rowCount+1});
            sheet.font(colCount, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.set(colCount,rowCount,commonFunc.weldWidgetLabels.welderId);
            sheet.align(colCount,rowCount,'center');
            sheet.valign(colCount,rowCount,'center');
            sheet.width(colCount,columnWidths.welderId);
            sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder});
            sheet.border(colCount,rowCount+1,{left:innerBorder,right:innerBorder,bottom:innerBorder});
            colCount++;
            sheet.merge({col:colCount,row:rowCount},{col:colCount+3,row:rowCount});
            sheet.align(colCount,rowCount,'center');
            sheet.valign(colCount,rowCount,'center');
            sheet.font(colCount, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.set(colCount,rowCount,commonFunc.weldWidgetLabels.welderNo);
            sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,bottom:innerBorder});
            for(var i=colCount+1;i<=colCount+2;i++){
              sheet.border(i,rowCount,{top:innerBorder,bottom:innerBorder});
            }
            sheet.border(colCount+3,rowCount,{top:innerBorder,right:innerBorder,bottom:innerBorder});
            colCount = colCount+4;
            sheet.merge({col:colCount,row:rowCount},{col:colCount,row:rowCount+1});
            sheet.font(colCount, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.set(colCount,rowCount,commonFunc.weldWidgetLabels.wpsNo);
            sheet.align(colCount,rowCount,'center');
            sheet.valign(colCount,rowCount,'center');
            sheet.width(colCount,columnWidths.wpsNo);
            sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder});
            sheet.border(colCount,rowCount+1,{left:innerBorder,right:innerBorder,bottom:innerBorder});
            colCount++;
            sheet.merge({col:colCount,row:rowCount},{col:colCount,row:rowCount+1});
            sheet.font(colCount, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.set(colCount,rowCount,commonFunc.weldWidgetLabels.remarks);
            sheet.align(colCount,rowCount,'center');
            sheet.valign(colCount,rowCount,'center');
            sheet.width(colCount,columnWidths.remarks);
            sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:outerBorder});
            sheet.border(colCount,rowCount+1,{left:innerBorder,right:outerBorder,bottom:innerBorder});

            rowCount++;
            colCount = firstColumn+9;
            sheet.font(colCount, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.set(colCount,rowCount,commonFunc.weldWidgetLabels.rootPass);
            sheet.align(colCount,rowCount,'center');
            sheet.valign(colCount,rowCount,'center');
            sheet.width(colCount,columnWidths.rootPass);
            sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
            colCount++;
            sheet.font(colCount, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.set(colCount,rowCount,commonFunc.weldWidgetLabels.hotPass);
            sheet.align(colCount,rowCount,'center');
            sheet.valign(colCount,rowCount,'center');
            sheet.width(colCount,columnWidths.hotPass);
            sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
            colCount++;
            sheet.font(colCount, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.set(colCount,rowCount,commonFunc.weldWidgetLabels.fillerPass);
            sheet.align(colCount,rowCount,'center');
            sheet.valign(colCount,rowCount,'center');
            sheet.width(colCount,columnWidths.fillerPass);
            sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
            colCount++;
            sheet.font(colCount, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.set(colCount,rowCount,commonFunc.weldWidgetLabels.capPass);
            sheet.align(colCount,rowCount,'center');
            sheet.valign(colCount,rowCount,'center');
            sheet.width(colCount,columnWidths.capPass);
            sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
            let count = 0;
            async.forEachSeries(excelData,function(excelRecord,nextRecord) {
              count++
              rowCount++;
              colCount = firstColumn;
              sheet.align(colCount,rowCount,'center');
              sheet.set(colCount,rowCount,count);
              sheet.border(colCount,rowCount,{left:outerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
              colCount++;
              sheet.align(colCount,rowCount,'center');
              sheet.set(colCount,rowCount,( excelRecord[commonFunc.pipeWidgetIds.pipeNo] || excelRecord[commonFunc.uniqueIdKey]));
              sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
              colCount++;
              sheet.align(colCount,rowCount,'center');
              sheet.set(colCount,rowCount,excelRecord[commonFunc.pipeWidgetIds.heatNo]);
              sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
              colCount++;
              sheet.align(colCount,rowCount,'center');
              sheet.set(colCount,rowCount,(excelRecord[commonFunc.pipeWidgetIds.coatingNo] || excelRecord["Coating Number"]));
              sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
              colCount++;
              sheet.align(colCount,rowCount,'center');
              sheet.set(colCount,rowCount,(excelRecord[commonFunc.pipeWidgetIds.length] || excelRecord["Length (m)"]));
              sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
              colCount++;
              sheet.align(colCount,rowCount,'center');
              sheet.set(colCount,rowCount,excelRecord[commonFunc.bendWidgetIds.angle]);
              sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
              colCount++;
              sheet.align(colCount,rowCount,'center');
              sheet.set(colCount,rowCount,excelRecord[commonFunc.weldWidgetIds.weldJointNumber]);
              sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
              colCount++;
              sheet.align(colCount,rowCount,'center');
              sheet.set(colCount,rowCount,excelRecord[commonFunc.weldWidgetIds.inspectionPerformed]);
              sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
              colCount++;
              sheet.align(colCount,rowCount,'center');
              sheet.set(colCount,rowCount,(excelRecord[commonFunc.weldWidgetIds.welderId] && excelRecord[commonFunc.weldWidgetIds.welderId].length)?excelRecord[commonFunc.weldWidgetIds.welderId].toString().replace(/,/g,'/'):'');
              sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
              colCount++;
              sheet.align(colCount,rowCount,'center');
              sheet.set(colCount,rowCount,(excelRecord[commonFunc.weldWidgetIds.rootPass] && excelRecord[commonFunc.weldWidgetIds.rootPass].length)?excelRecord[commonFunc.weldWidgetIds.rootPass].toString().replace(/,/g,'/'):'');
              sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
              colCount++;
              sheet.align(colCount,rowCount,'center');
              sheet.set(colCount,rowCount,(excelRecord[commonFunc.weldWidgetIds.hotPass] && excelRecord[commonFunc.weldWidgetIds.hotPass].length)?excelRecord[commonFunc.weldWidgetIds.hotPass].toString().replace(/,/g,'/'):'');
              sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
              colCount++;
              sheet.align(colCount,rowCount,'center');
              sheet.set(colCount,rowCount,(excelRecord[commonFunc.weldWidgetIds.fillerPass] && excelRecord[commonFunc.weldWidgetIds.fillerPass].length)?excelRecord[commonFunc.weldWidgetIds.fillerPass].toString().replace(/,/g,'/'):'');
              sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
              colCount++;
              sheet.align(colCount,rowCount,'center');
              sheet.set(colCount,rowCount,(excelRecord[commonFunc.weldWidgetIds.capPass] && excelRecord[commonFunc.weldWidgetIds.capPass].length)?excelRecord[commonFunc.weldWidgetIds.capPass].toString().replace(/,/g,'/'):'');
              sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
              colCount++;
              sheet.align(colCount,rowCount,'center');
              sheet.set(colCount,rowCount,excelRecord[commonFunc.weldWidgetIds.wpsNo]);
              sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
              colCount++;
              sheet.align(colCount,rowCount,'center');
              sheet.set(colCount,rowCount,excelRecord[commonFunc.weldWidgetIds.remarks]);
              sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,right:outerBorder,bottom:innerBorder});
              colCount++;
              nextRecord();
            },function(err) {

              // Progress
              rowCount++;
              colCount = firstColumn;
              sheet.merge({col:colCount,row:rowCount},{col:colCount+14,row:rowCount});
              sheet.font(colCount, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
              sheet.set(colCount,rowCount,commonFunc.weldWidgetLabels.progress);
              sheet.border(colCount,rowCount,{left:outerBorder,top:innerBorder,bottom:innerBorder});
              for(var i=colCount+1;i<=colCount+13;i++){
                sheet.border(i,rowCount,{top:innerBorder,bottom:innerBorder});
              }
              sheet.border(colCount+14,rowCount,{top:innerBorder,right:outerBorder,bottom:innerBorder});

              rowCount++;
              colCount = firstColumn;
              sheet.merge({col:colCount,row:rowCount},{col:colCount+14,row:rowCount});
              sheet.align(colCount,rowCount,'center');
              sheet.font(colCount, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
              sheet.set(colCount,rowCount,commonFunc.weldWidgetLabels.totalJointCompleted);
              sheet.border(colCount,rowCount,{left:outerBorder,top:innerBorder,bottom:innerBorder});
              for(var i=colCount+1;i<=colCount+13;i++){
                sheet.border(i,rowCount,{top:innerBorder,bottom:innerBorder});
              }
              sheet.border(colCount+14,rowCount,{top:innerBorder,right:outerBorder,bottom:innerBorder});

              rowCount++;
              colCount = firstColumn;
              sheet.merge({col:colCount,row:rowCount},{col:colCount+4,row:rowCount});
              sheet.align(colCount,rowCount,'center');
              sheet.font(colCount, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
              sheet.set(colCount,rowCount,dateRange.today);
              sheet.border(colCount,rowCount,{left:outerBorder,top:innerBorder,bottom:innerBorder});
              for(var i=colCount+1;i<=colCount+3;i++){
                sheet.border(i,rowCount,{top:innerBorder,bottom:innerBorder});
              }
              sheet.border(colCount+4,rowCount,{top:innerBorder,right:innerBorder,bottom:innerBorder});
              colCount = colCount+5;
              sheet.merge({col:colCount,row:rowCount},{col:colCount+4,row:rowCount});
              sheet.align(colCount,rowCount,'center');
              sheet.font(colCount, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
              sheet.set(colCount,rowCount,dateRange.previous);
              sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,bottom:innerBorder});
              for(var i=colCount+1;i<=colCount+3;i++){
                sheet.border(i,rowCount,{top:innerBorder,bottom:innerBorder});
              }
              sheet.border(colCount+4,rowCount,{top:innerBorder,right:innerBorder,bottom:innerBorder});
              colCount = colCount+5;
              sheet.merge({col:colCount,row:rowCount},{col:colCount+4,row:rowCount});
              sheet.align(colCount,rowCount,'center');
              sheet.font(colCount, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
              sheet.set(colCount,rowCount,commonFunc.weldWidgetLabels.cummulative);
              sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,bottom:innerBorder});
              for(var i=colCount+1;i<=colCount+3;i++){
                sheet.border(i,rowCount,{top:innerBorder,bottom:innerBorder});
              }
              sheet.border(colCount+4,rowCount,{top:innerBorder,right:outerBorder,bottom:innerBorder});

              rowCount++;
              colCount = firstColumn;
              sheet.merge({col:colCount,row:rowCount},{col:colCount+4,row:rowCount});
              sheet.align(colCount,rowCount,'center');
              sheet.set(colCount,rowCount,todayProgress );
              sheet.border(colCount,rowCount,{left:outerBorder,top:innerBorder,bottom:innerBorder});
              for(var i=colCount+1;i<=colCount+3;i++){
                sheet.border(i,rowCount,{top:innerBorder,bottom:innerBorder});
              }
              sheet.border(colCount+4,rowCount,{top:innerBorder,right:innerBorder,bottom:innerBorder});
              colCount = colCount+5;          
              sheet.merge({col:colCount,row:rowCount},{col:colCount+4,row:rowCount});
              sheet.align(colCount,rowCount,'center');
              sheet.set(colCount,rowCount,previousProgress);
              sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,bottom:innerBorder});
              for(var i=colCount+1;i<=colCount+3;i++){
                sheet.border(i,rowCount,{top:innerBorder,bottom:innerBorder});
              }
              sheet.border(colCount+4,rowCount,{top:innerBorder,right:innerBorder,bottom:innerBorder});
              colCount = colCount+5;
              sheet.merge({col:colCount,row:rowCount},{col:colCount+4,row:rowCount});
              sheet.align(colCount,rowCount,'center');
              sheet.set(colCount,rowCount,totalProgress );
              sheet.font(colCount, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
              sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,bottom:innerBorder});
              for(var i=colCount+1;i<=colCount+3;i++){
                sheet.border(i,rowCount,{top:innerBorder,bottom:innerBorder});
              }
              sheet.border(colCount+4,rowCount,{top:innerBorder,right:outerBorder,bottom:innerBorder});

              rowCount++;
              colCount = firstColumn
              sheet.merge({col:colCount,row:rowCount},{col:colCount+14,row:rowCount});
              sheet.set(colCount,rowCount,'');
              sheet.border(colCount,rowCount,{left:outerBorder,top:innerBorder,bottom:innerBorder});
              for(var i=colCount+1;i<=colCount+13;i++){
                sheet.border(i,rowCount,{top:innerBorder,bottom:innerBorder});
              }
              sheet.border(colCount+14,rowCount,{top:innerBorder,right:outerBorder,bottom:innerBorder});

              rowCount++;
              colCount = firstColumn;
              sheet.set(colCount,rowCount,'');
              sheet.border(colCount,rowCount,{left:outerBorder,top:innerBorder,bottom:innerBorder});
              colCount++;
              sheet.merge({col:colCount,row:rowCount},{col:colCount+6,row:rowCount});
              sheet.align(colCount,rowCount,'center');
              sheet.font(colCount, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
              sheet.set(colCount,rowCount,commonFunc.weldWidgetLabels.contractor);          
              sheet.border(colCount,rowCount,{top:innerBorder,bottom:innerBorder});
              for(var i=colCount;i<=colCount+5;i++){
                sheet.border(i,rowCount,{top:innerBorder,bottom:innerBorder});
              }
              sheet.border(colCount+5,rowCount,{top:innerBorder,right:innerBorder,bottom:innerBorder});
              colCount = colCount+7;
              sheet.merge({col:colCount,row:rowCount},{col:colCount+6,row:rowCount});
              sheet.align(colCount,rowCount,'center');
              sheet.font(colCount, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
              sheet.set(colCount,rowCount,commonFunc.weldWidgetLabels.client);
              sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,bottom:innerBorder});
              for(var i=colCount+1;i<=colCount+5;i++){
                sheet.border(i,rowCount,{top:innerBorder,bottom:innerBorder});
              }
              sheet.border(colCount+6,rowCount,{top:innerBorder,right:outerBorder,bottom:innerBorder});

              rowCount++;
              colCount = firstColumn;
              sheet.font(colCount, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
              sheet.set(colCount,rowCount,commonFunc.weldWidgetLabels.name);
              sheet.border(colCount,rowCount,{left:outerBorder,top:innerBorder,right:innerBorder,bottom:innerBorder});
              colCount++;
              sheet.merge({col:colCount,row:rowCount},{col:colCount+6,row:rowCount});
              sheet.align(colCount,rowCount,'center');
              sheet.set(colCount,rowCount,projectDetails.contractorno[0].name);
              sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,bottom:innerBorder});
              for(var i=colCount+1;i<=colCount+5;i++){
                sheet.border(i,rowCount,{top:innerBorder,bottom:innerBorder});
              }
              sheet.border(colCount+6,rowCount,{top:innerBorder,right:innerBorder,bottom:innerBorder});
              colCount = colCount+7;
              sheet.merge({col:colCount,row:rowCount},{col:colCount+6,row:rowCount});
              sheet.align(colCount,rowCount,'center');
              sheet.set(colCount,rowCount,projectDetails.clientno[0].name);
              sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,bottom:innerBorder});
              for(var i=colCount+1;i<=colCount+5;i++){
                sheet.border(i,rowCount,{top:innerBorder,bottom:innerBorder});
              }
              sheet.border(colCount+6,rowCount,{top:innerBorder,right:outerBorder,bottom:innerBorder});

              rowCount++;
              colCount = firstColumn;
              sheet.font(colCount, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
              sheet.set(colCount,rowCount,commonFunc.weldWidgetLabels.date);
              sheet.border(colCount,rowCount,{left:outerBorder,top:innerBorder,right:innerBorder,bottom:outerBorder});
              colCount++;
              sheet.merge({col:colCount,row:rowCount},{col:colCount+6,row:rowCount});
              sheet.align(colCount,rowCount,'center');
              sheet.set(colCount,rowCount,dateRange.vendorDate);
              sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,bottom:outerBorder});
              for(var i=colCount+1;i<=colCount+5;i++){
                sheet.border(i,rowCount,{top:innerBorder,bottom:outerBorder});
              }
              sheet.border(colCount+6,rowCount,{top:innerBorder,right:innerBorder,bottom:outerBorder});
              colCount = colCount+7;
              sheet.merge({col:colCount,row:rowCount},{col:colCount+6,row:rowCount});
              sheet.align(colCount,rowCount,'center');
              sheet.set(colCount,rowCount,dateRange.vendorDate);
              sheet.border(colCount,rowCount,{left:innerBorder,top:innerBorder,bottom:outerBorder});
              for(var i=colCount+1;i<=colCount+5;i++){
                sheet.border(i,rowCount,{top:innerBorder,bottom:outerBorder});
              }
              sheet.border(colCount+6,rowCount,{top:innerBorder,right:outerBorder,bottom:outerBorder});

              // }
              // data['reportName'] = 'Welding';
              // excelConstants.saveReportNumber(data,function() {
                callback(workbook);
              // });
            })
          });
        });
      }
      else if(excelData.message && (data.type=="mail" || data.type=="download")) {
        callback({message:commonFunc.messages.noDataFound,status:commonFunc.statusCodes.noDataStatusCode});
      } 
      else {
        callback(workbook);
      }
        
    });
}


module.exports = {
    generateReport: generateReport
}