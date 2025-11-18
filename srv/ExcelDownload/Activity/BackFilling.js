var async = require('async');
var excelConstants = require('../MainFiles/excelConstants');
var commonFun = require('../MainFiles/form');
var firstRow = 1;
var firstColumn = 1;
var dateRange;


var generateReport = function (workbook, data, projectDetails, callback) {
  excelConstants.fetchReportsData(data, "Backfilling", function (excelData) {
    if (Array.isArray(excelData) && excelData.length > 0) {
      data=JSON.parse(JSON.stringify(data))
      data['reportName'] = commonFun.reportNames.backfilling;
      data['formid'] = commonFun.forms.Backfilling.formId;
      excelConstants.fetchActivityProgress(data, function (progress) {
        var todayProgress = 0;
        var previousProgress = 0;
        var totalProgress = 0;
        if (progress.length) {
          let today = progress[0].Today[0] || " ";
          let previous = progress[0].Previous[0] || " ";
          if (today.Total)
            todayProgress = parseFloat(today.Total);
          if (previous.Total)
            previousProgress = parseFloat(previous.Total);
        }

        totalProgress = todayProgress + previousProgress;
        
        dateRange = excelConstants.dateRangeCalculation(data);
        let details = {};
        let record = JSON.parse(JSON.stringify(excelData[0]));
        console.log(record);
        if (record["Id_2427442970"])
          details["weldNo"] = record["Id_2427442970"];
        else
          details["weldNo"] = record["Id_2542874873"];
        details['projectId'] = projectDetails._id;
        excelConstants.fetchPipeSize(details, function (pipeSpec) {
          excelConstants.fetchReportNumber(data, function (reportNo) {
            if (dateRange.reportNo)
              reportNo = "";

            // Create a new worksheet with 10 columns and 12 rows
            var sheet = workbook.createSheet('Backfilling Report', 11, excelData.length + 30);
            // Fill some data
            sheet.merge({ col: 1, row: 2 }, { col: 3, row: 2 });
            sheet.set(1, 2, '');
            sheet.merge({ col: 4, row: 2 }, { col: 9, row: 2 });


            sheet.font(4, 2, { name: 'Calibri', sz: '20', family: '3', scheme: '-', bold: 'true' });
            sheet.set(4, 2, 'BACKFILLING REPORT');
            sheet.align(4, 2, 'center');
            sheet.valign(4, 2, 'center');
            count = 1;
            sheet.height(2, 60);
            sheet.set(10, 2, '');
            sheet.set(11, 2, '');
            let labels1 = ['Sr. No.', 'Chainage (m)', '', 'Joint No.(s)', 'Section\nLength\n(m)', 'Padding Check', 'Crown', 'Warning Mat', 'Any special\nprotection', 'Remarks'];
            let labels2 = ['', 'From', 'To', 'If req'];
            let projectInfo = ['Project Name', 'Client', 'Execution Partner', 'Doc. No.', 'Contractor', 'Report Generated Date', 'Pipe size & Specification', 'Report No.'];
            let recordIds = ['Id_7197420905', 'Id_5550856264', 'Id_2542874873', 'Id_1567869128', 'Id_6545160103', 'Id_2888624632', 'Id_2498739236', 'Id_5356106134', 'Id_3420248098'];

            let pmc = projectDetails.pmcno || " ";
            let contractor = projectDetails.contractorno || " ";
            let client = projectDetails.clientno || " ";
            var today = new Date();
            var date = today.getDate() + '-' + (today.getMonth() + 1) + '-' + today.getFullYear();

            sheet.merge({ col: 1, row: 3 }, { col: 11, row: 3 });
            sheet.set(1, 3, ' ');
            // Project Details
            sheet.merge({ col: 1, row: 4 }, { col: 2, row: 4 });
            sheet.set(1, 4, projectInfo[0]);
            sheet.font(1, 4, { name: 'Calibri', sz: '12', family: '3', scheme: '-', bold: 'true' });
            sheet.merge({ col: 3, row: 4 }, { col: 11, row: 4 });
            sheet.set(3, 4, projectDetails.name);

            sheet.merge({ col: 1, row: 5 }, { col: 2, row: 5 });
            sheet.set(1, 5, projectInfo[1]);
            sheet.font(1, 5, { name: 'Calibri', sz: '12', family: '3', scheme: '-', bold: 'true' });
            sheet.merge({ col: 3, row: 5 }, { col: 8, row: 5 });
            sheet.set(3, 5, client[0].name || " ");
            sheet.set(9, 5, dateRange.reportNo ? '' : projectInfo[7]);
            sheet.font(9, 5, { name: 'Calibri', sz: '12', family: '3', scheme: '-', bold: 'true' });
            sheet.merge({ col: 10, row: 5 }, { col: 11, row: 5 });
            sheet.set(10, 5, dateRange.reportNo ? '' : reportNo);

            sheet.merge({ col: 1, row: 6 }, { col: 2, row: 6 });
            sheet.set(1, 6, projectInfo[2]);
            sheet.font(1, 6, { name: 'Calibri', sz: '12', family: '3', scheme: '-', bold: 'true' });
            sheet.merge({ col: 3, row: 6 }, { col: 8, row: 6 });
            sheet.set(3, 6, pmc[0].name || " ");
            sheet.set(9, 6, projectInfo[3]);
            sheet.font(9, 6, { name: 'Calibri', sz: '12', family: '3', scheme: '-', bold: 'true' });
            sheet.merge({ col: 10, row: 6 }, { col: 11, row: 6 });
            sheet.set(10, 6, '');

            sheet.merge({ col: 1, row: 7 }, { col: 2, row: 7 });
            sheet.set(1, 7, projectInfo[4]);
            sheet.font(1, 7, { name: 'Calibri', sz: '12', family: '3', scheme: '-', bold: 'true' });
            sheet.merge({ col: 3, row: 7 }, { col: 8, row: 7 });
            sheet.set(3, 7, contractor[0].name || " ");
            sheet.set(9, 7, projectInfo[5]);
            sheet.font(9, 7, { name: 'Calibri', sz: '12', family: '3', scheme: '-', bold: 'true' });
            sheet.merge({ col: 10, row: 7 }, { col: 11, row: 7 });
            sheet.set(10, 7, date);

            sheet.merge({ col: 1, row: 8 }, { col: 2, row: 8 });
            sheet.set(1, 8, projectInfo[6]);
            sheet.font(1, 8, { name: 'Calibri', sz: '12', family: '3', scheme: '-', bold: 'true' });
            sheet.merge({ col: 3, row: 8 }, { col: 11, row: 8 });
            sheet.set(3, 8, pipeSpec);

            sheet.merge({ col: 1, row: 9 }, { col: 11, row: 9 });
            sheet.set(1, 9, '');

            async.forEachSeries(labels1, function (label, nextLabel) {
              sheet.font(count, 10, { name: 'Calibri', sz: '12', family: '3', scheme: '-', bold: 'true' });
              sheet.wrap(count, 10, 'true');
              sheet.font(count, 11, { name: 'Calibri', sz: '12', family: '3', scheme: '-', bold: 'true' });
              sheet.wrap(count, 11, 'true');
              sheet.width(count, 20);
              sheet.height(10, 40);
              sheet.height(11, 30);
              sheet.align(count, 10, 'center');
              sheet.align(count, 11, 'center');
              sheet.valign(count, 10, 'center')
              sheet.valign(count, 11, 'center')
              count++;
              nextLabel();
            }, function (err1) {
              //Headers line 1
              sheet.merge({ col: 1, row: 10 }, { col: 1, row: 11 });
              sheet.set(1, 10, labels1[0]);

              sheet.merge({ col: 2, row: 10 }, { col: 3, row: 10 });
              sheet.set(2, 10, labels1[1]);

              sheet.merge({ col: 4, row: 10 }, { col: 4, row: 11 });
              sheet.set(4, 10, labels1[3]);

              sheet.merge({ col: 5, row: 10 }, { col: 5, row: 11 });
              sheet.set(5, 10, labels1[4]);

              sheet.merge({ col: 6, row: 10 }, { col: 6, row: 11 });
              sheet.set(6, 10, labels1[5]);

              sheet.merge({ col: 7, row: 10 }, { col: 7, row: 11 });
              sheet.set(7, 10, labels1[6]);

              sheet.merge({ col: 8, row: 10 }, { col: 8, row: 11 });
              sheet.set(8, 10, labels1[7]);

              // sheet.merge({col:10,row:10},{col:10,row:11});
              sheet.set(9, 10, labels1[8]);

              sheet.merge({ col: 10, row: 10 }, { col: 10, row: 11 });
              sheet.set(10, 10, labels1[9]);




              //Headers line 2
              sheet.set(2, 11, labels2[1]);
              sheet.set(3, 11, labels2[2]);
              sheet.set(4, 11, labels2[3]);
              // sheet.set(5, 11, labels2[4]);
              //sheet.set(10, 11, labels2[5]);

              let rowCount = 12;
              let recordCount = 1;
              var fieldProblems = [];
              var cummulative = 0;

              async.forEachSeries(excelData, function (excelRecord, nextRecord) {
                let record = excelRecord;
                if (record[recordIds[3]] && parseFloat(record[recordIds[3]]) != NaN) {
                  cummulative = cummulative + parseFloat(record[recordIds[3]]);
                } else {
                  cummulative = cummulative + 0;
                }
                // Records
                if (record[commonFun.loweringWidgetIds.fieldProblem])
                  fieldProblems.push(record[commonFun.loweringWidgetIds.fieldProblem]);
                sheet.set(1, rowCount, recordCount);
                sheet.set(2, rowCount, record[recordIds[0]]);
                sheet.set(3, rowCount, record[recordIds[1]]);
                sheet.height(rowCount, record[recordIds[2]]!=undefined?18*record[recordIds[2]].length:" ");
                sheet.set(4, rowCount, record[recordIds[2]]!=undefined?record[recordIds[2]].toString().replace(/,/g,"\n"):" ");
              //  sheet.set(4, rowCount, record[recordIds[2]]);
                sheet.set(5, rowCount, isNaN(parseFloat(record[recordIds[3]]))?record[recordIds[3]]:parseFloat(record[recordIds[3]]).toFixed(2));
                sheet.set(6, rowCount, record[recordIds[4]]);
                sheet.set(7, rowCount, record[recordIds[5]]);
                sheet.set(8, rowCount, record[recordIds[6]]);
                sheet.set(9, rowCount, record[recordIds[7]]);
                sheet.set(10, rowCount, record[recordIds[8]]);
                sheet.set(11, rowCount, record[recordIds[9]]);

                for (let i = 1; i <= 11; i++) {
                  sheet.align(i, rowCount, 'center');
                }
                rowCount++;
                recordCount++;
                nextRecord();

              }, function (err2) {
                // callback(workbook);

                sheet.set(1, rowCount, 'Total');
                sheet.align(1, rowCount, 'center');

                sheet.font(1, rowCount, { name: 'Calibri', sz: '12', family: '3', scheme: '-', bold: 'true' });
                sheet.font(5, rowCount, { name: 'Calibri', sz: '12', family: '3', scheme: '-', bold: 'true' });
                sheet.set(5, rowCount,parseFloat(cummulative).toFixed(2));
                sheet.align(5, rowCount, 'center');
                rowCount++;

                sheet.merge({ col: 1, row: rowCount }, { col: 11, row: rowCount });
                sheet.set(1, rowCount, '');

                rowCount++;
                sheet.merge({ col: 1, row: rowCount }, { col: 2, row: rowCount + 1 });
                sheet.set(1, rowCount, 'Progress');
                sheet.align(1, rowCount, 'center');
                sheet.font(1, rowCount, { name: 'Calibri', sz: '12', family: '3', scheme: '-', bold: 'true' });

                sheet.merge({ col: 3, row: rowCount }, { col: 5, row: rowCount });
                sheet.set(3, rowCount, dateRange.today);
                sheet.align(3, rowCount, 'center');
                sheet.font(3, rowCount, { name: 'Calibri', sz: '12', family: '3', scheme: '-', bold: 'true' });

                sheet.merge({ col: 6, row: rowCount }, { col: 8, row: rowCount });
                sheet.set(6, rowCount, dateRange.previous);
                sheet.align(6, rowCount, 'center');
                sheet.font(6, rowCount, { name: 'Calibri', sz: '12', family: '3', scheme: '-', bold: 'true' });

                sheet.merge({ col: 9, row: rowCount }, { col: 11, row: rowCount });
                sheet.set(9, rowCount, 'Cumulative');
                sheet.align(9, rowCount, 'center');
                sheet.font(9, rowCount, { name: 'Calibri', sz: '12', family: '3', scheme: '-', bold: 'true' });

                rowCount++;

                sheet.merge({ col: 3, row: rowCount }, { col: 5, row: rowCount });
                sheet.set(3, rowCount, todayProgress.toFixed(2));
                sheet.align(3, rowCount, 'center');
                sheet.font(3, rowCount, { name: 'Calibri', sz: '12', family: '3', scheme: '-', bold: 'true' });

                sheet.merge({ col: 6, row: rowCount }, { col: 8, row: rowCount });
                sheet.set(6, rowCount, previousProgress.toFixed(2));
                sheet.align(6, rowCount, 'center');
                sheet.font(6, rowCount, { name: 'Calibri', sz: '12', family: '3', scheme: '-', bold: 'true' });

                sheet.merge({ col: 9, row: rowCount }, { col: 11, row: rowCount });
                sheet.set(9, rowCount, totalProgress.toFixed(2));
                sheet.align(9, rowCount, 'center');
                sheet.font(9, rowCount, { name: 'Calibri', sz: '12', family: '3', scheme: '-', bold: 'true' });



                rowCount++;


                sheet.merge({ col: 1, row: rowCount }, { col: 6, row: rowCount });
                sheet.set(1, rowCount, 'Contractor');
                sheet.align(1, rowCount, 'center');
                sheet.font(1, rowCount, { name: 'Calibri', sz: '12', family: '3', scheme: '-', bold: 'true' });

                sheet.merge({ col: 7, row: rowCount }, { col: 11, row: rowCount });
                sheet.set(7, rowCount, 'Client');
                sheet.align(7, rowCount, 'center');
                sheet.font(7, rowCount, { name: 'Calibri', sz: '12', family: '3', scheme: '-', bold: 'true' });

                rowCount++;
                sheet.set(1, rowCount, 'Name');
                sheet.align(1, rowCount, 'center');
                sheet.font(1, rowCount, { name: 'Calibri', sz: '12', family: '3', scheme: '-', bold: 'true' });

                sheet.merge({ col: 2, row: rowCount }, { col: 6, row: rowCount });
                sheet.set(2, rowCount, contractor[0].name || " ");
                sheet.align(2, rowCount, 'center');

                sheet.merge({ col: 7, row: rowCount }, { col: 11, row: rowCount });
                sheet.set(7, rowCount, client[0].name || " ");
                sheet.align(7, rowCount, 'center');

                rowCount++;
                sheet.set(1, rowCount, 'Date');
                sheet.align(1, rowCount, 'center');
                sheet.font(1, rowCount, { name: 'Calibri', sz: '12', family: '3', scheme: '-', bold: 'true' });

                sheet.merge({ col: 2, row: rowCount }, { col: 6, row: rowCount });
                sheet.set(2, rowCount, dateRange.vendorDate);
                sheet.align(2, rowCount, 'center');

                sheet.merge({ col: 7, row: rowCount }, { col: 11, row: rowCount });
                sheet.set(7, rowCount, dateRange.vendorDate);
                sheet.align(7, rowCount, 'center');
                // }
                // data['reportName'] = 'Backfilling';
                // excelConstants.saveReportNumber(data, function() {
                callback(workbook);
                // })
              })
            });
          })
        })

      })
    }
    else if (excelData.message && data.type == "mail") {
      callback({ message: commonFun.messages.noDataFound, status: commonFun.statusCodes.noDataStatusCode });
    } else if (excelData.message && data.type == "download") {
      callback({ message: commonFun.messages.noDataFound, status: commonFun.statusCodes.noDataStatusCode });

    } else {
      callback(workbook);
    }
  });
}


module.exports = {
  generateReport: generateReport
}