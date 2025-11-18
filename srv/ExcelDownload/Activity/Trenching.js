var async = require('async');
var excelConstants = require('../MainFiles/excelConstants');
var commonFun = require('../MainFiles/form');
var dateRange;


var generateReport = function (workbook, data, projectDetails, callback) {
  excelConstants.fetchReportsData(data, "Trenching", function (excelData) {
    if (Array.isArray(excelData) && excelData.length) {
      data['reportName'] = commonFun.reportNames.trenching;
      data['formid'] = commonFun.forms.Trenching.formId;
      excelConstants.fetchActivityProgress(data, function (progress) {
        var todaySoilProgress = 0;
        var previousSoilProgress = 0;
        var todayTarProgress = 0;
        var previousTarProgress = 0;
        var totalSoilProgress = 0;
        var totalTarProgress = 0;
        if (progress.length) {
          let soilToday = progress[0].soilToday[0] || " ";
          let soilPrevious = progress[0].soilPrevious[0] || " ";
          let tarToday = progress[0].tarToday[0] || " ";
          let tarPrevious = progress[0].tarPrevious[0] || " ";

          if (soilToday.total)
            todaySoilProgress = parseFloat(soilToday.total);
          if (soilPrevious.total)
            previousSoilProgress = parseFloat(soilPrevious.total);
          if (tarToday.total)
            todayTarProgress = parseFloat(tarToday.total);
          if (tarPrevious.total)
            previousTarProgress = parseFloat(tarPrevious.total);
        }

        totalSoilProgress = todaySoilProgress + previousSoilProgress;
        totalTarProgress = todayTarProgress + previousTarProgress;
        dateRange = excelConstants.dateRangeCalculation(data);

        excelConstants.fetchReportNumber(data, function (reportNo) {
          if (dateRange.reportNo)
            reportNo = "";
          // Create a new worksheet with 10 columns and 12 rows
          var sheet = workbook.createSheet('Trenching Report', 11, excelData.length + 25);
          // Fill some data
          sheet.set(1, 2, '');
          sheet.set(2, 2, '');
          sheet.merge({ col: 3, row: 2 }, { col: 8, row: 2 });

          sheet.font(3, 2, { name: 'Calibri', sz: '20', family: '3', scheme: '-', bold: 'true' });
          sheet.set(3, 2, 'TRENCHING REPORT');
          sheet.align(3, 2, 'center');
          sheet.valign(3, 2, 'center');
          count = 1;
          sheet.height(2, 60);
          sheet.set(9, 2, '');
          sheet.set(10, 2, '');


          labels1 = ['Sr. No.', 'Chainage\n(m)', 'Joint No.(s)', 'Type of Soil', 'Section\nLength\n(m)', 'Trench\nDepth\n(m)', 'Detail of Reference', 'Remarks', '', '', ''];
          labels2 = ['From', 'To', 'Soil', 'Tar', 'Detail(Landmark)', 'Reference distance\n(m)'];
          projectInfo = ['Project Name', 'Client', 'Execution Partner', 'Doc. No.', 'Contractor', 'Report Generated Date', 'Weather', 'Report No.'];
          recordIds = ['Location_3863757364', 'Location_7180690927', 'Id_1109833595', 'Soil', 'Tar', 'Id_9877005214', 'Id_9708437483', 'Id_4071676615', 'Id_3827882221', 'Id_1410436322'];
          let pmc = projectDetails.pmcno || " ";
          let contractor = projectDetails.contractorno || " ";
          let client = projectDetails.clientno || " ";
          var today = new Date();
          var date = today.getDate() + '-' + (today.getMonth() + 1) + '-' + today.getFullYear();
          // sheet.font(1, 8, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
          sheet.merge({ col: 1, row: 3 }, { col: 10, row: 3 });
          // Project Details
          sheet.merge({ col: 1, row: 4 }, { col: 2, row: 4 });
          sheet.set(1, 4, projectInfo[0]);
          sheet.font(1, 4, { name: 'Calibri', sz: '12', family: '3', scheme: '-', bold: 'true' });

          sheet.merge({ col: 3, row: 4 }, { col: 10, row: 4 });
          sheet.set(3, 4, projectDetails.name);

          sheet.merge({ col: 1, row: 5 }, { col: 2, row: 5 });
          sheet.set(1, 5, projectInfo[2]);
          sheet.font(1, 5, { name: 'Calibri', sz: '12', family: '3', scheme: '-', bold: 'true' });
          sheet.merge({ col: 3, row: 5 }, { col: 5, row: 5 });
          sheet.set(3, 5, pmc[0].name || " ");
          sheet.merge({ col: 6, row: 5 }, { col: 7, row: 5 });
          sheet.set(6, 5, projectInfo[3]);
          sheet.font(6, 5, { name: 'Calibri', sz: '12', family: '3', scheme: '-', bold: 'true' });
          sheet.merge({ col: 8, row: 5 }, { col: 10, row: 5 });
          sheet.set(8, 5, '');

          sheet.merge({ col: 1, row: 6 }, { col: 2, row: 6 });
          sheet.set(1, 6, projectInfo[4]);
          sheet.font(1, 6, { name: 'Calibri', sz: '12', family: '3', scheme: '-', bold: 'true' });
          sheet.merge({ col: 3, row: 6 }, { col: 5, row: 6 });
          sheet.set(3, 6, contractor[0].name || " ");
          sheet.merge({ col: 6, row: 6 }, { col: 7, row: 6 });

          sheet.set(6, 6, projectInfo[5]);
          sheet.font(6, 6, { name: 'Calibri', sz: '12', family: '3', scheme: '-', bold: 'true' });
          sheet.merge({ col: 8, row: 6 }, { col: 10, row: 6 });
          sheet.set(8, 6, date);

          sheet.merge({ col: 1, row: 7 }, { col: 2, row: 7 });
          sheet.set(1, 7, projectInfo[1]);
          sheet.font(1, 7, { name: 'Calibri', sz: '12', family: '3', scheme: '-', bold: 'true' });
          sheet.merge({ col: 3, row: 7 }, { col: 5, row: 7 });
          sheet.set(3, 7, client[0].name || " ");
          sheet.merge({ col: 6, row: 7 }, { col: 7, row: 7 });
          sheet.set(6, 7, dateRange.reportNo ? '' : projectInfo[7]);
          sheet.font(6, 7, { name: 'Calibri', sz: '12', family: '3', scheme: '-', bold: 'true' });
          sheet.merge({ col: 8, row: 7 }, { col: 10, row: 7 });
          sheet.set(8, 7, dateRange.reportNo ? '' : reportNo);


          sheet.merge({ col: 1, row: 8 }, { col: 10, row: 8 });
          sheet.set(1, 8, '');

          async.forEachSeries(labels1, function (label, nextLabel) {
            sheet.font(count, 9, { name: 'Calibri', sz: '12', family: '3', scheme: '-', bold: 'true' });
            sheet.wrap(count, 9, 'true');
            sheet.font(count, 10, { name: 'Calibri', sz: '12', family: '3', scheme: '-', bold: 'true' });
            sheet.wrap(count, 10, 'true');
            sheet.width(count, 22);
            sheet.height(9, 40);
            sheet.height(10, 30);
            sheet.align(count, 9, 'center');
            sheet.align(count, 10, 'center');
            sheet.valign(count, 9, 'center')
            sheet.valign(count, 10, 'center')
            count++;
            nextLabel();
          }, function (err1) {
        //Headers line 1
        sheet.merge({col:1,row:9},{col:1,row:10});
        sheet.set(1, 9, labels1[0]);

        sheet.merge({col:2,row:9},{col:3,row:9});
        sheet.set(2, 9, labels1[1]);
        
        sheet.merge({col:4,row:9},{col:4,row:10});
        sheet.set(4, 9, labels1[2]);

        sheet.merge({col:5,row:9},{col:6,row:9});
        sheet.set(5, 9, labels1[3]);

        sheet.merge({col:7,row:9},{col:7,row:10});
        sheet.set(7, 9, labels1[4]);

        sheet.merge({col:8,row:9},{col:8,row:10});
        sheet.set(8, 9, labels1[5]);

        sheet.merge({col:9,row:9},{col:10,row:9});
        sheet.set(9, 9, labels1[6]);

        sheet.merge({col:11,row:9},{col:11,row:10});
        sheet.set(11, 9, labels1[7]);



            //Headers line 2
            sheet.set(2, 10, labels2[0]);
            sheet.set(3, 10, labels2[1]);
            sheet.set(5, 10, labels2[2]);
            sheet.set(6, 10, labels2[3]);
            sheet.set(9, 10, labels2[4]);
            sheet.set(10, 10, labels2[5]);

            let rowCount = 11;
            let recordCount = 1;
            var cummulative = 0;
            async.forEachSeries(excelData, function (excelRecord, nextRecord) {
              let record = excelRecord;
              if (record[recordIds[5]] && parseFloat(record[recordIds[5]]) != NaN) {
                cummulative = cummulative + parseFloat(record[recordIds[5]]);
              } else {
                cummulative = cummulative + 0;
              }

              // Records
              sheet.set(1, rowCount, recordCount);
             // sheet.wrap(2, rowCount, 'true');
              //sheet.wrap(3, rowCount, 'true');
              sheet.set(2, rowCount, record[recordIds[0]]);
              sheet.set(3, rowCount, record[recordIds[1]]);
              sheet.height(rowCount, record[recordIds[2]]!=undefined?14*record[recordIds[2]].length:" ");
              sheet.set(4, rowCount, record[recordIds[2]]!=undefined?record[recordIds[2]].toString().replace(/,/g,"\n"):" ");
              sheet.set(5, rowCount, record[recordIds[3]]);
              sheet.set(6, rowCount, record[recordIds[4]]);
              sheet.set(7, rowCount, isNaN(parseFloat(record[recordIds[5]]))?record[recordIds[5]]:parseFloat(record[recordIds[5]]).toFixed(2));//section length
              sheet.set(8, rowCount, record[recordIds[6]]);
              sheet.set(9, rowCount, record[recordIds[7]]);
              sheet.set(10, rowCount, record[recordIds[8]]);
              for (let i = 1; i <= 10; i++) {
                sheet.align(i, rowCount, 'center');
              }
              rowCount++;
              recordCount++;
              nextRecord();

            }, function (err2) {

              sheet.set(1, rowCount, 'Total');
                sheet.align(1, rowCount, 'center');
                sheet.font(1, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
                sheet.set(7, rowCount, parseFloat(cummulative).toFixed(2));
                sheet.align(7, rowCount, 'center');
                rowCount++;
      
                sheet.merge({col:1,row:rowCount},{col:2,row:rowCount});
                sheet.set(1, rowCount, 'Progress\n(m)');
                sheet.align(1, rowCount, 'center');
                sheet.font(1, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
      
                sheet.merge({col:3,row:rowCount},{col:4,row:rowCount});
                sheet.set(3, rowCount, dateRange.today);
                sheet.align(3, rowCount, 'center');
                sheet.font(3, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
      
                sheet.merge({col:5,row:rowCount},{col:6,row:rowCount});
                sheet.set(5, rowCount, dateRange.previous);
                sheet.align(5, rowCount, 'center');
                sheet.font(5, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
      
                sheet.merge({col:7,row:rowCount},{col:10,row:rowCount});
                sheet.set(7, rowCount, 'Cumulative');
                sheet.align(7, rowCount, 'center');
                sheet.font(7, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
      
                rowCount++;
                sheet.merge({col:1,row:rowCount},{col:2,row:rowCount});
                sheet.set(1, rowCount, 'TAR');
                sheet.align(1, rowCount, 'center');
                sheet.font(1, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
                sheet.merge({col:3,row:rowCount},{col:4,row:rowCount});
                sheet.set(3, rowCount, todayTarProgress );
                sheet.align(3, rowCount, 'center');
                sheet.merge({col:5,row:rowCount},{col:6,row:rowCount});
                sheet.set(5, rowCount, previousTarProgress.toFixed(2) );
                sheet.align(5, rowCount, 'center');
                sheet.merge({col:7,row:rowCount},{col:10,row:rowCount});
                sheet.set(7, rowCount, totalTarProgress.toFixed(2) );
                sheet.align(7, rowCount, 'center');

                rowCount++;
                sheet.merge({col:1,row:rowCount},{col:2,row:rowCount});
                sheet.set(1, rowCount, 'SOIL');
                sheet.align(1, rowCount, 'center');
                sheet.font(1, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
                sheet.merge({col:3,row:rowCount},{col:4,row:rowCount});
                sheet.set(3, rowCount, todaySoilProgress );
                sheet.align(3, rowCount, 'center');
                sheet.merge({col:5,row:rowCount},{col:6,row:rowCount});
                sheet.set(5, rowCount, previousSoilProgress.toFixed(2) );
                sheet.align(5, rowCount, 'center');
                sheet.merge({col:7,row:rowCount},{col:10,row:rowCount});
                sheet.set(7, rowCount, totalSoilProgress.toFixed(2) );
                sheet.align(7, rowCount, 'center');
      
                // if(!dateRange.reportNo) {

                rowCount++;

                sheet.merge({col:1,row:rowCount},{col:6,row:rowCount});
                sheet.set(1, rowCount, 'Execution Partner');
                sheet.align(1, rowCount, 'center');
                sheet.font(1, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
      
                sheet.merge({col:7,row:rowCount},{col:10,row:rowCount});
                sheet.set(7, rowCount, 'Client');
                sheet.align(7, rowCount, 'center');
                sheet.font(7, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
      

                rowCount++;
                sheet.set(1, rowCount, 'Name'	);
                sheet.align(1, rowCount, 'center');
                sheet.font(1, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
      
                sheet.merge({col:2,row:rowCount},{col:6,row:rowCount});
                sheet.set(2, rowCount, pmc[0].name || " ");
                sheet.align(2, rowCount, 'center');
      
                sheet.merge({col:7,row:rowCount},{col:10,row:rowCount});
                sheet.set(7, rowCount, client[0].name || " ");
                sheet.align(7, rowCount, 'center');

                rowCount++;

                sheet.set(1, rowCount, 'Date'	);
                sheet.align(1, rowCount, 'center');
                sheet.font(1, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
      
                sheet.merge({col:2,row:rowCount},{col:6,row:rowCount});
                sheet.set(2, rowCount, dateRange.vendorDate);
                sheet.align(2, rowCount, 'center');
      
                sheet.merge({col:7,row:rowCount},{col:10,row:rowCount});
                sheet.set(7, rowCount, dateRange.vendorDate);
                sheet.align(7, rowCount, 'center');
      
                // }
                
                // data['reportName'] = 'Trenching';
                // excelConstants.saveReportNumber(data, function() {
                  callback(workbook);
                // })
              })
            });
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


module.exports = {
    generateReport: generateReport
}
