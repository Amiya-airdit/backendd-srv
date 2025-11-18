var async = require('async');
var excelConstants = require('../MainFiles/excelConstants');
var commonFunc = require('../MainFiles/form');
var excelbuilder = require('msexcel-builder-colorfix');
var firstColumn = 1;
var firstRow = 1;
var dateRange;



var generateReport = function (workbook, data, projectDetails, callback) {
  excelConstants.fetchElectroFusionReportsData(data, function (excelData) {
    console.log(data);
    data['reportName'] = commonFunc.reportNames.electroFusion;
    data['formid'] = commonFunc.forms.electroFusionReport.formId;
    if (Array.isArray(excelData) && excelData.length > 0) {
      excelConstants.fetchReportNumber(data, function (reportNo) {
        dateRange = excelConstants.dateRangeCalculation(data);
        if (dateRange.reportNo)
          reportNo = "";
        let pmc = projectDetails.pmcno || " ";
        let contractor = projectDetails.contractorno || " ";
        let client = projectDetails.clientno || " ";
        var today = new Date();
        var date = today.getDate() + '-' + (today.getMonth() + 1) + '-' + today.getFullYear();


        var innerBorder = 'thin';
        var outerBorder = 'medium';
        var colCount = firstColumn;
        var rowCount = firstRow;

        var sheet = workbook.createSheet(commonFunc.electroFusionLabels.sheetName, 15, excelData.length + 30);
        sheet.width(colCount, 20);
        sheet.height(rowCount, 30);
        sheet.width(colCount + 1, 20);
        sheet.height(rowCount + 1, 30);
        sheet.height(rowCount + 2, 20);
        sheet.height(rowCount + 3, 20);
        sheet.height(rowCount + 4, 20);
        sheet.height(rowCount + 5, 20);
        sheet.height(rowCount + 6, 20);
        sheet.height(rowCount + 7, 20);
        sheet.height(rowCount + 8, 20);
        sheet.height(rowCount + 9, 20);
        sheet.merge({ col: colCount, row: rowCount + 1 }, { col: colCount + 1, row: rowCount });
        sheet.merge({ col: colCount + 2, row: rowCount + 1 }, { col: colCount + 5, row: rowCount });

        sheet.border(colCount, rowCount, { left: outerBorder, top: outerBorder, right: outerBorder, bottom: outerBorder });
        sheet.set(colCount + 2, rowCount, commonFunc.electroFusionLabels.heading);
        sheet.align(colCount + 2, rowCount, 'center');
        sheet.valign(colCount + 2, rowCount, 'center');
        sheet.font(colCount + 2, rowCount, { name: 'Calibri', sz: '15', bold: 'true' });

        sheet.merge({ col: colCount + 6, row: rowCount + 1 }, { col: colCount + 7, row: rowCount });
        sheet.font(colCount + 6, rowCount + 1, { name: 'Calibri', sz: '15', family: '3', scheme: '-', bold: 'true' });


        sheet.set(colCount, rowCount + 2, commonFunc.electroFusionLabels.project);
        sheet.font(colCount, rowCount + 2, { name: 'Calibri', sz: '12', family: '3', scheme: '-', bold: 'true' });
        sheet.merge({ col: colCount + 1, row: rowCount + 2 }, { col: colCount + 5, row: rowCount + 2 });
        sheet.set(colCount + 1, rowCount + 2, projectDetails.name);

        sheet.set(colCount, rowCount + 3, commonFunc.electroFusionLabels.client);
        sheet.font(colCount, rowCount + 3, { name: 'Calibri', sz: '12', family: '3', scheme: '-', bold: 'true' });
        sheet.merge({ col: colCount + 1, row: rowCount + 3 }, { col: colCount + 5, row: rowCount + 3 });
        sheet.set(colCount + 1, rowCount + 3, client[0].name || " ");

        sheet.set(colCount, rowCount + 4, commonFunc.electroFusionLabels.contractor);
        sheet.font(colCount, rowCount + 4, { name: 'Calibri', sz: '12', family: '3', scheme: '-', bold: 'true' });
        sheet.merge({ col: colCount + 1, row: rowCount + 4 }, { col: colCount + 5, row: rowCount + 4 });
        sheet.set(colCount + 1, rowCount + 4, contractor[0].name || " ");

        sheet.set(colCount, rowCount + 5, commonFunc.electroFusionLabels.tpia);
        sheet.font(colCount, rowCount + 5, { name: 'Calibri', sz: '12', family: '3', scheme: '-', bold: 'true' });
        sheet.merge({ col: colCount + 1, row: rowCount + 5 }, { col: colCount + 5, row: rowCount + 5 });
        sheet.set(colCount + 1, rowCount + 5, pmc[0].name || " ");

        sheet.set(colCount, rowCount + 6, commonFunc.electroFusionLabels.ga);
        sheet.font(colCount, rowCount + 6, { name: 'Calibri', sz: '12', family: '3', scheme: '-', bold: 'true' });
        sheet.merge({ col: colCount + 1, row: rowCount + 6 }, { col: colCount + 5, row: rowCount + 6 });
        sheet.set(colCount + 1, rowCount + 6, projectDetails.GA);

        sheet.set(colCount, rowCount + 7, commonFunc.electroFusionLabels.area);
        sheet.font(colCount, rowCount + 7, { name: 'Calibri', sz: '12', family: '3', scheme: '-', bold: 'true' });
        sheet.merge({ col: colCount + 1, row: rowCount + 7 }, { col: colCount + 5, row: rowCount + 7 });
        sheet.set(colCount + 1, rowCount + 7, projectDetails.area);

        sheet.set(colCount, rowCount + 8, commonFunc.electroFusionLabels.location);
        sheet.font(colCount, rowCount + 8, { name: 'Calibri', sz: '12', family: '3', scheme: '-', bold: 'true' });
        sheet.merge({ col: colCount + 1, row: rowCount + 8 }, { col: colCount + 5, row: rowCount + 8 });
        sheet.set(colCount + 1, rowCount + 8, projectDetails.location);


        sheet.width(colCount + 6, 30);
        //  sheet.height(rowCount + 6, 30);
        sheet.width(colCount + 7, 20);
        //   sheet.height(rowCount + 7, 30);

        sheet.set(colCount + 6, rowCount + 2, commonFunc.electroFusionLabels.recordNo);
        sheet.font(colCount + 6, rowCount + 2, { name: 'Calibri', sz: '12', family: '3', scheme: '-', bold: 'true' });

        sheet.set(colCount + 7, rowCount + 2, dateRange.reportNo ? '' : reportNo);
        sheet.font(colCount + 7, rowCount + 2, { name: 'Calibri', sz: '12', family: '3', scheme: '-', bold: 'true' });

        sheet.set(colCount + 6, rowCount + 3, commonFunc.electroFusionLabels.date);
        sheet.font(colCount + 6, rowCount + 3, { name: 'Calibri', sz: '12', family: '3', scheme: '-', bold: 'true' });

        sheet.set(colCount + 7, rowCount + 3, date);
        sheet.font(colCount + 7, rowCount + 3, { name: 'Calibri', sz: '12', family: '3', scheme: '-', bold: 'true' });


        for (var i = colCount; i <= colCount + 7; i++) {
          sheet.border(i, rowCount, { top: outerBorder, bottom: outerBorder, left: outerBorder, right: outerBorder });
        }

        for (var i = colCount; i <= colCount + 7; i++) {
          sheet.border(i, rowCount + 1, { top: outerBorder, bottom: outerBorder, left: outerBorder, bottom: outerBorder, right: outerBorder });
        }
        for (var i = colCount; i <= colCount + 7; i++) {
          sheet.border(i, rowCount + 2, { top: outerBorder, bottom: outerBorder, left: outerBorder, bottom: outerBorder, right: outerBorder });
        }
        for (var i = colCount; i <= colCount + 7; i++) {
          sheet.border(i, rowCount + 3, { top: outerBorder, bottom: outerBorder, left: outerBorder, bottom: outerBorder, right: outerBorder });
        }
        for (var i = colCount; i <= colCount + 7; i++) {
          sheet.border(i, rowCount + 4, { top: outerBorder, bottom: outerBorder, left: outerBorder, bottom: outerBorder, right: outerBorder });
        }
        for (var i = colCount; i <= colCount + 7; i++) {
          sheet.border(i, rowCount + 5, { top: outerBorder, bottom: outerBorder, left: outerBorder, bottom: outerBorder, right: outerBorder });
        }
        for (var i = colCount; i <= colCount + 7; i++) {
          sheet.border(i, rowCount + 6, { top: outerBorder, bottom: outerBorder, left: outerBorder, bottom: outerBorder, right: outerBorder });
        }
        for (var i = colCount; i <= colCount + 7; i++) {
          sheet.border(i, rowCount + 7, { top: outerBorder, bottom: outerBorder, left: outerBorder, bottom: outerBorder, right: outerBorder });
        }
        for (var i = colCount; i <= colCount + 7; i++) {
          sheet.border(i, rowCount + 8, { top: outerBorder, bottom: outerBorder, left: outerBorder, bottom: outerBorder, right: outerBorder });
        }
        for (var i = colCount; i <= colCount + 7; i++) {
          sheet.border(i, rowCount + 9, { top: outerBorder, bottom: outerBorder, left: outerBorder, right: outerBorder });
        }

        sheet.border(colCount, rowCount + 10, { left: outerBorder, top: outerBorder, right: outerBorder, bottom: outerBorder });
        sheet.merge({ col: colCount, row: rowCount + 9 }, { col: colCount + 7, row: rowCount + 9 });
        sheet.set(colCount, rowCount + 9, commonFunc.electroFusionLabels.efMachineDetails);
        sheet.align(colCount, rowCount + 9, 'center');
        sheet.font(colCount, rowCount + 9, { name: 'Calibri', sz: '15', bold: 'true' });

        sheet.width(colCount + 2, 20);
        //  sheet.height(rowCount + 2, 30);
        sheet.width(colCount + 3, 20);
        //   sheet.height(rowCount + 3, 30);

        sheet.merge({ col: colCount, row: rowCount + 10 }, { col: colCount, row: rowCount + 11 });
        sheet.merge({ col: colCount + 1, row: rowCount + 10 }, { col: colCount + 1, row: rowCount + 11 });
        sheet.merge({ col: colCount + 2, row: rowCount + 10 }, { col: colCount + 2, row: rowCount + 11 });
        sheet.height(rowCount + 10, 20);
        sheet.height(rowCount + 11, 20);
        sheet.set(colCount, rowCount + 10, commonFunc.electroFusionLabels.srNo);
        for(var i = rowCount + 10; i <=rowCount + 11; i++){
          sheet.border(colCount, i, { top: outerBorder, bottom: outerBorder, left: outerBorder, right: outerBorder });
        }
        sheet.font(colCount, rowCount + 10, { name: 'Calibri', sz: '12', bold: 'true' });
        sheet.set(colCount + 1, rowCount + 10, commonFunc.electroFusionLabels.location);
        for(var i = rowCount + 10; i <=rowCount + 11; i++){
            sheet.border(colCount +1, i, { top: outerBorder, bottom: outerBorder, left: outerBorder, right: outerBorder });
        }
        sheet.font(colCount + 1, rowCount + 10, { name: 'Calibri', sz: '12', bold: 'true' });
        sheet.set(colCount + 2, rowCount + 10, commonFunc.electroFusionLabels.pipeOD);
        for(var i = rowCount + 10; i <=rowCount + 11; i++){
          sheet.border(colCount + 2, i, { top: outerBorder, bottom: outerBorder, left: outerBorder, right: outerBorder });
        }
        sheet.font(colCount + 2, rowCount + 10, { name: 'Calibri', sz: '12', bold: 'true' });
        sheet.merge({ col: colCount + 3, row: rowCount + 10 }, { col: colCount + 4, row: rowCount + 10 });
        sheet.set(colCount + 3, rowCount + 10, commonFunc.electroFusionLabels.pipeFittingDetail);
        sheet.border(colCount + 3, rowCount + 10, { top: outerBorder, bottom: outerBorder, left: outerBorder, right: outerBorder });
        sheet.font(colCount + 3, rowCount + 10, { name: 'Calibri', sz: '12', bold: 'true' });
        sheet.set(colCount + 3, rowCount + 11, commonFunc.electroFusionLabels.make);
        sheet.border(colCount + 3, rowCount + 11, { top: outerBorder, bottom: outerBorder, left: outerBorder, right: outerBorder });
        sheet.font(colCount + 3, rowCount + 11, { name: 'Calibri', sz: '12', bold: 'true' });
        sheet.set(colCount + 4, rowCount + 11, commonFunc.electroFusionLabels.batchNo);
        sheet.border(colCount + 4, rowCount + 11, { top: outerBorder, bottom: outerBorder, left: outerBorder, right: outerBorder });
        sheet.font(colCount + 4, rowCount + 11, { name: 'Calibri', sz: '12', bold: 'true' });
        sheet.wrap(colCount + 4, rowCount + 11, 'true');

        sheet.height(rowCount + 11, 30);
        sheet.wrap(colCount + 9, rowCount + 11, 'true');
        sheet.align(colCount, rowCount + 10, 'center');
        sheet.align(colCount + 1, rowCount + 10, 'center');
        sheet.align(colCount + 2, rowCount + 10, 'center');
        sheet.align(colCount + 3, rowCount + 10, 'center');
        sheet.align(colCount + 5, rowCount + 10, 'center');
        sheet.align(colCount + 6, rowCount + 10, 'center');
        sheet.align(colCount + 7, rowCount + 10, 'center');
        sheet.align(colCount + 3, rowCount + 11, 'center');
        sheet.align(colCount + 4, rowCount + 12, 'center');

        sheet.width(colCount + 4, 20);
        sheet.width(colCount + 5, 30);

        sheet.merge({ col: colCount + 5, row: rowCount + 10 }, { col: colCount + 5, row: rowCount + 11 });
        sheet.merge({ col: colCount + 6, row: rowCount + 10 }, { col: colCount + 6, row: rowCount + 11 });
        sheet.merge({ col: colCount + 7, row: rowCount + 10 }, { col: colCount + 7, row: rowCount + 11 });


        sheet.set(colCount + 5, rowCount + 10, commonFunc.electroFusionLabels.jointNo);
        for(var i = rowCount + 10; i <=rowCount + 11; i++){
          sheet.border(colCount + 5, i, { top: outerBorder, bottom: outerBorder, left: outerBorder, right: outerBorder });
        }
        sheet.font(colCount + 5, rowCount + 10, { name: 'Calibri', sz: '12', bold: 'true' });

        sheet.set(colCount + 6, rowCount + 10, commonFunc.electroFusionLabels.heatingTime);
        for(var i = rowCount + 10; i <=rowCount + 11; i++){
             sheet.border(colCount +6, i, { top: outerBorder, bottom: outerBorder, left: outerBorder, right: outerBorder });
        }
        sheet.font(colCount + 6, rowCount + 10, { name: 'Calibri', sz: '12', bold: 'true' });
        sheet.set(colCount + 7, rowCount + 10, commonFunc.electroFusionLabels.coolingTime);
        for(var i = rowCount + 10; i <=rowCount + 11; i++){
          sheet.border(colCount+7, i, { top: outerBorder, bottom: outerBorder, left: outerBorder, right: outerBorder });
        }
        sheet.font(colCount + 7, rowCount + 10, { name: 'Calibri', sz: '12', bold: 'true' });

        rowCount = 12;
        rowCount++;
        colCount = firstColumn;
        let recordCount = 1;
        async.forEachSeries(excelData, function (excelRecord, nextRecord) {
          let record = excelRecord;
          sheet.set(colCount, rowCount, recordCount);
          sheet.border(colCount , rowCount, { top: outerBorder, bottom: outerBorder, right: outerBorder, left: outerBorder });
          sheet.set(colCount + 1, rowCount, record[commonFunc.electroFusionWidgetIds.Location]);
          sheet.border(colCount + 1, rowCount, { top: outerBorder, bottom: outerBorder, right: outerBorder, left: outerBorder });
          sheet.set(colCount + 2, rowCount, record[commonFunc.electroFusionWidgetIds.PipeOD]);
          sheet.border(colCount + 2, rowCount, { top: outerBorder, bottom: outerBorder, right: outerBorder, left: outerBorder });
          sheet.set(colCount + 3, rowCount, record[commonFunc.electroFusionWidgetIds.pfMake]);
          sheet.border(colCount + 3, rowCount, { top: outerBorder, bottom: outerBorder, right: outerBorder, left: outerBorder });
          sheet.set(colCount + 4, rowCount, record[commonFunc.electroFusionWidgetIds.BatchNo]);
          sheet.border(colCount + 4, rowCount, { top: outerBorder, bottom: outerBorder, right: outerBorder, left: outerBorder });
          sheet.set(colCount + 5, rowCount, record[commonFunc.electroFusionWidgetIds.EFJointNo]);
          sheet.border(colCount + 5, rowCount, { top: outerBorder, bottom: outerBorder, right: outerBorder, left: outerBorder });
          sheet.set(colCount + 6, rowCount, record[commonFunc.electroFusionWidgetIds.HeatingTime]);
          sheet.border(colCount + 6, rowCount, { top: outerBorder, bottom: outerBorder, right: outerBorder, left: outerBorder });
          sheet.set(colCount + 7, rowCount, record[commonFunc.electroFusionWidgetIds.CoolingTime]);
          sheet.border(colCount + 7, rowCount, { top: outerBorder, bottom: outerBorder, right: outerBorder, left: outerBorder });
          for (let i = firstColumn; i <= firstColumn + 7; i++) {
            sheet.align(i, rowCount, 'center');
          }
          rowCount++;
          recordCount++;
          nextRecord();
        }, function (err1) {
          sheet.merge({ col: colCount + 1, row: rowCount }, { col: colCount + 7, row: rowCount });
          sheet.set(colCount, rowCount, 'Remarks');
          for (var i = colCount ; i <= colCount + 7; i++) {
            sheet.border(i, rowCount, { top: outerBorder, bottom: outerBorder, right: outerBorder, left: outerBorder });
          }
          sheet.font(colCount, rowCount, { name: 'Calibri', sz: '12', bold: 'true' });
          rowCount++;
          sheet.border(colCount, rowCount, { top: outerBorder, bottom: outerBorder, right: outerBorder, left: outerBorder });
          sheet.merge({ col: colCount + 1, row: rowCount }, { col: colCount + 3, row: rowCount });
          sheet.set(colCount + 1, rowCount, commonFunc.electroFusionLabels.contractor);
          for (var i = colCount + 1; i <= colCount + 3; i++) {
            sheet.border(i, rowCount, { top: outerBorder, bottom: outerBorder, right: outerBorder, left: outerBorder });
          }
          sheet.font(colCount + 1, rowCount, { name: 'Calibri', sz: '12', bold: 'true' });
          sheet.align(colCount + 1, rowCount, 'center');
          sheet.merge({ col: colCount + 4, row: rowCount }, { col: colCount + 5, row: rowCount });
          sheet.merge({ col: colCount + 6, row: rowCount }, { col: colCount + 7, row: rowCount });

          sheet.set(colCount + 4, rowCount, commonFunc.electroFusionLabels.tpia);
          for (var i = colCount + 4; i <= colCount + 5; i++) {
            sheet.border(i, rowCount, { top: outerBorder, bottom: outerBorder, right: outerBorder, left: outerBorder });
          }
          sheet.font(colCount + 4, rowCount, { name: 'Calibri', sz: '12', bold: 'true' });
          sheet.align(colCount + 4, rowCount, 'center');
          sheet.set(colCount + 6, rowCount, commonFunc.electroFusionLabels.client);
          for (var i = colCount + 6; i <= colCount + 7; i++) {
            sheet.border(i, rowCount, { top: outerBorder, bottom: outerBorder, right: outerBorder, left: outerBorder });
          }
          sheet.font(colCount + 6, rowCount, { name: 'Calibri', sz: '12', bold: 'true' });
          sheet.align(colCount + 6, rowCount, 'center');
          rowCount++;

          sheet.set(colCount, rowCount, commonFunc.electroFusionLabels.name);
          sheet.border(colCount, rowCount, { top: outerBorder, bottom: outerBorder, right: outerBorder, left: outerBorder });
          sheet.font(colCount, rowCount, { name: 'Calibri', sz: '12', bold: 'true' });
          sheet.merge({ col: colCount + 1, row: rowCount }, { col: colCount + 3, row: rowCount });
          sheet.set(colCount + 1, rowCount, contractor[0].name || "");
          for (var i = colCount + 1; i <= colCount + 3; i++) {
            sheet.border(i, rowCount, { top: outerBorder, bottom: outerBorder, right: outerBorder, left: outerBorder });
          }
          sheet.align(colCount + 1, rowCount, 'center');
          sheet.merge({ col: colCount + 4, row: rowCount }, { col: colCount + 5, row: rowCount });
          sheet.set(colCount + 4, rowCount, pmc[0].name || "");
          for (var i = colCount + 4; i <= colCount + 5; i++) {
            sheet.border(i, rowCount, { top: outerBorder, bottom: outerBorder, right: outerBorder, left: outerBorder });
          }
          sheet.align(colCount + 4, rowCount, 'center');
          sheet.merge({ col: colCount + 6, row: rowCount }, { col: colCount + 7, row: rowCount });
          sheet.set(colCount + 6, rowCount, client[0].name || "");
          for (var i = colCount + 6; i <= colCount + 7; i++) {
            sheet.border(i, rowCount, { top: outerBorder, bottom: outerBorder, right: outerBorder, left: outerBorder });
          }
          sheet.align(colCount + 6, rowCount, 'center');
          rowCount++;

          sheet.set(colCount, rowCount, commonFunc.electroFusionLabels.dateRange);
          sheet.font(colCount, rowCount, { name: 'Calibri', sz: '12', bold: 'true' });
          sheet.border(colCount, rowCount, { top: outerBorder, bottom: outerBorder, right: outerBorder, left: outerBorder });
          sheet.merge({ col: colCount + 1, row: rowCount }, { col: colCount + 3, row: rowCount });
          sheet.set(colCount + 1, rowCount, dateRange.vendorDate);
          for (var i = colCount + 1; i <= colCount + 3; i++) {
            sheet.border(i, rowCount, { top: outerBorder, bottom: outerBorder, right: outerBorder, left: outerBorder });
          }
          sheet.align(colCount + 1, rowCount, 'center');
          sheet.merge({ col: colCount + 4, row: rowCount }, { col: colCount + 5, row: rowCount });
          sheet.set(colCount + 4, rowCount, dateRange.vendorDate);
          for (var i = colCount + 4; i <= colCount + 5; i++) {
            sheet.border(i, rowCount, { top: outerBorder, bottom: outerBorder, right: outerBorder, left: outerBorder });
          }
          sheet.align(colCount + 4, rowCount, 'center');
          sheet.merge({ col: colCount + 6, row: rowCount }, { col: colCount + 7, row: rowCount });
          sheet.set(colCount + 6, rowCount, dateRange.vendorDate);
          for (var i = colCount + 6; i <= colCount + 7; i++) {
            sheet.border(i, rowCount, { top: outerBorder, bottom: outerBorder, right: outerBorder, left: outerBorder });
          }
          sheet.align(colCount + 6, rowCount, 'center');
          sheet.wrap(colCount, rowCount, 'true');
         /* rowCount++;
       
           sheet.merge({ col: colCount + 1, row: rowCount }, { col: colCount + 3, row: rowCount });
          sheet.border(colCount, rowCount, { top: outerBorder, bottom: outerBorder, right: outerBorder, left: outerBorder });
          sheet.set(colCount, rowCount, commonFunc.electroFusionLabels.format)
          sheet.font(colCount, rowCount, { name: 'Calibri', sz: '12', bold: 'true' });
          sheet.set(colCount + 1, rowCount, commonFunc.electroFusionLabels.preparedBy);
          for (var i = colCount + 1; i <= colCount + 3; i++) {
            sheet.border(i, rowCount, { top: outerBorder, bottom: outerBorder, right: outerBorder, left: outerBorder });
          }
          sheet.font(colCount + 1, rowCount, { name: 'Calibri', sz: '12', bold: 'true' });
          sheet.align(colCount + 1, rowCount, 'center');
          sheet.merge({ col: colCount + 4, row: rowCount }, { col: colCount + 5, row: rowCount });
          for (var i = colCount + 4; i <= colCount + 5; i++) {
            sheet.border(i, rowCount, { top: outerBorder, bottom: outerBorder, right: outerBorder, left: outerBorder });
          }
          sheet.set(colCount + 4, rowCount, commonFunc.electroFusionLabels.reviewedBy);
          sheet.font(colCount + 4, rowCount, { name: 'Calibri', sz: '12', bold: 'true' });
          sheet.align(colCount + 4, rowCount, 'center');
          sheet.merge({ col: colCount + 6, row: rowCount }, { col: colCount + 7, row: rowCount });
          sheet.set(colCount + 6, rowCount, commonFunc.electroFusionLabels.approvedBy);
          for (var i = colCount + 6; i <= colCount + 7; i++) {
            sheet.border(i, rowCount, { top: outerBorder, bottom: outerBorder, right: outerBorder, left: outerBorder });
          }
          sheet.font(colCount + 6, rowCount, { name: 'Calibri', sz: '12', bold: 'true' });
          sheet.align(colCount + 6, rowCount, 'center');
          sheet.wrap(colCount, rowCount, 'true');
          rowCount++;

          sheet.merge({ col: colCount + 1, row: rowCount }, { col: colCount + 3, row: rowCount });
          sheet.border(colCount, rowCount, { top: outerBorder, bottom: outerBorder, right: outerBorder, left: outerBorder });
          sheet.set(colCount, rowCount, commonFunc.electroFusionLabels.designation)
          sheet.font(colCount, rowCount, { name: 'Calibri', sz: '12', bold: 'true' });
          sheet.set(colCount + 1, rowCount, commonFunc.electroFusionLabels.imsTeam);
          for (var i = colCount + 1; i <= colCount + 3; i++) {
            sheet.border(i, rowCount, { top: outerBorder, bottom: outerBorder, right: outerBorder, left: outerBorder });
          }
          sheet.font(colCount + 1, rowCount, { name: 'Calibri', sz: '12', bold: 'true' });
          sheet.align(colCount + 1, rowCount, 'center');
          sheet.merge({ col: colCount + 4, row: rowCount }, { col: colCount + 5, row: rowCount });
          sheet.set(colCount + 4, rowCount, commonFunc.electroFusionLabels.cluster);
          for (var i = colCount + 4; i <= colCount + 5; i++) {
            sheet.border(i, rowCount, { top: outerBorder, bottom: outerBorder, right: outerBorder, left: outerBorder });
          }
          sheet.font(colCount + 4, rowCount, { name: 'Calibri', sz: '12', bold: 'true' });
          sheet.align(colCount + 4, rowCount, 'center');
          sheet.merge({ col: colCount + 6, row: rowCount }, { col: colCount + 7, row: rowCount });
          for (var i = colCount + 6; i <= colCount + 7; i++) {
            sheet.border(i, rowCount, { top: outerBorder, bottom: outerBorder, right: outerBorder, left: outerBorder });
          }
          sheet.set(colCount + 6, rowCount, commonFunc.electroFusionLabels.steeringCommitte);
          sheet.font(colCount + 6, rowCount, { name: 'Calibri', sz: '12', bold: 'true' });
          sheet.align(colCount + 6, rowCount, 'center');
          sheet.wrap(colCount, rowCount, 'true'); */

          callback(workbook);
        })


      })
    }
    else if (excelData.message && (data.type == "mail" || data.type == "download")) {
      callback({ message: commonFunc.messages.noDataFound, status: commonFunc.statusCodes.noDataStatusCode });

    } else {
      callback(workbook);
    }
  })

}



module.exports = {
  generateReport: generateReport
}
