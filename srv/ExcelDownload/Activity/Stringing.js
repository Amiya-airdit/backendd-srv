var async = require('async');
var excelConstants = require('../MainFiles/excelConstants');
var commonFun = require('../MainFiles/form');
var dateRange;


var generateReport = function(workbook,data, projectDetails, callback) {
    excelConstants.fetchReportsData(data, "Stringing", function(excelData) {
      if(Array.isArray(excelData) && excelData.length) {
        data['reportName'] = commonFun.reportNames.stringing;
        data['formid'] = commonFun.forms.Stringing.formId;
        excelConstants.fetchActivityProgress(data, function(progress) {
          var todayProgress = 0;
          var previousProgress = 0;
          var todayNoProgress = 0;
          var previousNoProgress = 0;
          var totalProgress = 0;
          var totalNoProgress = 0;
          if(progress.length) {
            let today = progress[0].Today[0] || " ";
            let previous = progress[0].Previous[0] || " ";
            let todayNos = progress[0].TodayPipes[0] || " ";
            let previousNos = progress[0].PreviousPipes[0] || " ";

            if(today.Total)
            todayProgress = parseFloat(today.Total);
            if(previous.Total)
            previousProgress = parseFloat(previous.Total);
            if(todayNos.totalPipes)
            todayNoProgress = parseFloat(todayNos.totalPipes);
            if(previousNos.totalPipes)
            previousNoProgress = parseFloat(previousNos.totalPipes);
          }
          totalProgress = todayProgress + previousProgress;
          totalNoProgress = todayNoProgress + previousNoProgress;
          dateRange = excelConstants.dateRangeCalculation(data);


          excelConstants.fetchReportNumber(data, function(reportNo) {
            if(dateRange.reportNo)
              reportNo = "";
              // Create a new worksheet with 10 columns and 12 rows
            var sheet = workbook.createSheet('Stringing Report', 9, excelData.length+25);
            // Fill some data
            sheet.set(1, 1, '');
            sheet.set(2, 1, '');
            sheet.merge({col:3,row:1},{col:7,row:1});
      
            sheet.font(3, 1, {name:'Calibri',sz:'20',family:'3',scheme:'-',bold:'true'});
            sheet.set(3, 1, 'STRINGING REPORT');

            sheet.align(3, 1, 'center');
            sheet.valign(3, 1, 'center');
            count = 1;
            sheet.height(1, 60);
            sheet.set(8, 1, '');
            sheet.set(9, 1, '');
      
            labels1 = ['Sr. No.','Pipe No.','Heat No.',	'Wall\nThk.\n(mm)', 'Yard\nCoating\nNo.','Chainage\n(km)','','Length\n(m)','Remarks'];
            labels2 = [ '','','','','','From',	'To', '',''];
            projectInfo = ['Project', 'Client', 'Report Generated Date', 'Execution Partner', 'Report No.', 'Contractor',	'Doc. No.'];
            recordIds = ['Id_7664913491', 'Id_2735501675','Id_5691767824','Id_2301686949','Id_8453023560','Id_5238180658','Id_9825157255','Id_6845727228'];
            let pmc = projectDetails.pmcno || " ";
            let contractor = projectDetails.contractorno|| " ";
            let client = projectDetails.clientno|| " ";
            var today = new Date();
            var date = today.getDate()+'-'+(today.getMonth()+1)+'-'+today.getFullYear();
            // sheet.font(1, 8, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.merge({col:1,row:2},{col:9,row:2});
            // Project Details
            sheet.merge({col:1,row:3},{col:2,row:3});
            sheet.set(1, 3, projectInfo[0]);
            sheet.font(1, 3, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});

            sheet.merge({col:3,row:3},{col:9,row:3});
            sheet.set(3, 3, projectDetails.name);

      
      
            sheet.merge({col:1,row:4},{col:2,row:4});
            sheet.set(1, 4, projectInfo[1]);
            sheet.font(1, 4, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.merge({col:3,row:4},{col:5,row:4});
            sheet.set(3, 4, client[0].name || " ");
            sheet.merge({col:6,row:4},{col:7,row:4});
            sheet.set(6, 4, projectInfo[2]);
            sheet.font(6, 4, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.merge({col:8,row:4},{col:9,row:4});        
            sheet.set(8, 4, date);

            sheet.merge({col:1,row:5},{col:2,row:5});
            sheet.set(1, 5, projectInfo[3]);
            sheet.font(1, 5, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.merge({col:3,row:5},{col:5,row:5});
            sheet.set(3, 5, pmc[0].name || " ");
            sheet.merge({col:6,row:5},{col:7,row:5});
            sheet.set(6, 5, dateRange.reportNo?'':projectInfo[4]);
            sheet.font(6, 5, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.merge({col:8,row:5},{col:9,row:5});
            sheet.set(8, 5, dateRange.reportNo?'':reportNo);

            sheet.merge({col:1,row:6},{col:2,row:6});
            sheet.set(1, 6, projectInfo[5]);
            sheet.font(1, 6, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.merge({col:3,row:6},{col:5,row:6});
            sheet.set(3, 6, contractor[0].name || " ");
            sheet.merge({col:6,row:6},{col:7,row:6});
            sheet.set(6, 6, projectInfo[6]);
            sheet.font(6, 6, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.merge({col:8,row:6},{col:9,row:6});
            sheet.set(8, 6, '');


            sheet.merge({col:1,row:7},{col:9,row:7});
            sheet.set(1, 7, '');
        
            async.forEachSeries(labels1, function(label, nextLabel) {
              sheet.font(count, 8, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
              sheet.wrap(count, 8, 'true');
              sheet.font(count, 9, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
              sheet.wrap(count, 9, 'true');
              sheet.width(count, 20);
              sheet.height(8, 40);
              sheet.height(9, 30);
              sheet.align(count, 8, 'center');
              sheet.align(count, 9, 'center');
              sheet.valign(count, 8, 'center')
              sheet.valign(count, 9, 'center')
              count++;
              nextLabel();
            }, function(err1) {
              //Headers line 1
              sheet.merge({col:1,row:8},{col:1,row:9});
              sheet.set(1, 8, labels1[0]);

              sheet.merge({col:2,row:8},{col:2,row:9});
              sheet.set(2, 8, labels1[1]);

              sheet.merge({col:3,row:8},{col:3,row:9});
              sheet.set(3, 8, labels1[2]);
              
              sheet.merge({col:4,row:8},{col:4,row:9});
              sheet.set(4, 8, labels1[3]);
      
              sheet.merge({col:5,row:8},{col:5,row:9});
              sheet.set(5, 8, labels1[4]);
      
              sheet.merge({col:6,row:8},{col:7,row:8});
              sheet.set(6, 8, labels1[5]);
                
              sheet.merge({col:8,row:8},{col:8,row:9});
              sheet.set(8, 8, labels1[7]);

              sheet.merge({col:9,row:8},{col:9,row:9});
              sheet.set(9, 8, labels1[8]);
      
      
              //Headers line 2
              sheet.set(2, 9, labels2[0]);
              sheet.set(3, 9, labels2[1]);
              sheet.set(6, 9, labels2[5]);
              sheet.set(7, 9, labels2[6]);
              sheet.set(8, 9, labels2[7]);
      
              let rowCount = 10;
              let recordCount = 1;
              var totalLengthValue = 0;
              async.forEachSeries(excelData, function(excelRecord, nextRecord) {
                let record = excelRecord;
                // Records
                sheet.set(1, rowCount, recordCount);
                sheet.set(2, rowCount, record[recordIds[0]]);
                sheet.set(3, rowCount, record['Heat No']);
                sheet.set(4, rowCount, record['Wall Thickness']);
                sheet.set(5, rowCount, record['Coating No']);
                sheet.set(6, rowCount, record[recordIds[4]]);
                sheet.set(7, rowCount, record[recordIds[5]]);
                sheet.set(8, rowCount, isNaN(parseFloat(record[recordIds[6]]))?record[recordIds[6]]:parseFloat(record[recordIds[6]]).toFixed(2));
                sheet.set(9, rowCount, record[recordIds[7]]);
                for(let i=1;i <= 10; i++) {
                  sheet.align(i, rowCount, 'center');
                }
                rowCount++;
                recordCount++;
                if(record[recordIds[6]] &&  parseFloat(record[recordIds[6]]) != NaN) {
                  totalLengthValue = totalLengthValue + parseFloat(record[recordIds[6]]);
                } else {
                    totalLengthValue = totalLengthValue + 0;
                }
                nextRecord();
                
              }, function(err2){

                sheet.merge({col:1,row:rowCount},{col:7,row:rowCount});
                sheet.set(1, rowCount, 'Total');
                sheet.align(1, rowCount, 'right');
                
                sheet.font(1, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
                sheet.set(8, rowCount, parseFloat(totalLengthValue).toFixed(2));
                sheet.font(8, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
                sheet.align(8, rowCount, 'center');


                rowCount++;

                sheet.merge({col:1,row:rowCount},{col:9,row:rowCount});
                sheet.set(1, rowCount, '');

                rowCount++;
                sheet.merge({col:1,row:rowCount},{col:2,row:rowCount+2});
                sheet.set(1, rowCount, 'Progress');
                sheet.align(1, rowCount, 'center');
                sheet.valign(1, rowCount, 'center')
                sheet.font(1, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
      
      
                sheet.merge({col:3,row:rowCount},{col:5,row:rowCount});
                sheet.set(3, rowCount, dateRange.today);
                sheet.align(3, rowCount, 'center');
                sheet.font(3, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
      
                sheet.merge({col:6,row:rowCount},{col:7,row:rowCount});
                sheet.set(6, rowCount, dateRange.previous);
                sheet.align(6, rowCount, 'center');
                sheet.font(6, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
      
                sheet.merge({col:8,row:rowCount},{col:9,row:rowCount});
                sheet.set(8, rowCount, 'Cumulative');
                sheet.align(8, rowCount, 'center');
                sheet.font(8, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
      
                rowCount++;
      
                // sheet.merge({col:3,row:rowCount},{col:4,row:rowCount});
                sheet.set(3, rowCount, 'Nos.');
                sheet.align(3, rowCount, 'center');
                sheet.merge({col:4,row:rowCount},{col:5,row:rowCount});
                sheet.set(4, rowCount, '(m)');
                sheet.align(4, rowCount, 'center');
                
                sheet.set(6, rowCount, 'Nos.');
                sheet.align(6, rowCount, 'center');
                sheet.set(7, rowCount, '(m)');
                sheet.align(7, rowCount, 'center');
                sheet.set(8, rowCount, 'Nos.');
                sheet.align(8, rowCount, 'center');
                sheet.set(9, rowCount, '(m)');
                sheet.align(9, rowCount, 'center');

                rowCount++;
                sheet.set(3, rowCount, todayNoProgress);
                sheet.align(3, rowCount, 'center');
                sheet.merge({col:4,row:rowCount},{col:5,row:rowCount});
                sheet.set(4, rowCount, todayProgress.toFixed(2) );
                sheet.align(4, rowCount, 'center');
                sheet.set(6, rowCount, previousNoProgress );
                sheet.align(6, rowCount, 'center');
                sheet.set(7, rowCount, previousProgress.toFixed(2) );
                sheet.align(7, rowCount, 'center');
                sheet.set(8, rowCount, totalNoProgress );
                sheet.align(8, rowCount, 'center');
                sheet.set(9, rowCount, totalProgress.toFixed(2) );
                sheet.align(9, rowCount, 'center');
                rowCount++;

                sheet.merge({col:1,row:rowCount},{col:9,row:rowCount});
                sheet.set(1, rowCount, '');
                // if(!dateRange.reportNo) {
                rowCount++;
                sheet.merge({col:1,row:rowCount},{col:2,row:rowCount});
                sheet.set(1, rowCount, '');
                sheet.align(1, rowCount, 'center');
      
                sheet.merge({col:3,row:rowCount},{col:4,row:rowCount});
                sheet.set(3, rowCount, 'Contractor');
                sheet.align(3, rowCount, 'center');
                sheet.font(3, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
      
      
                sheet.merge({col:5,row:rowCount},{col:7,row:rowCount});
                sheet.set(5, rowCount, 'Execution Partner');
                sheet.align(5, rowCount, 'center');
                sheet.font(5, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
      
      
                sheet.merge({col:8,row:rowCount},{col:9,row:rowCount});
                sheet.set(8, rowCount, 'Client');
                sheet.align(8, rowCount, 'center');
                sheet.font(8, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
             
      
                rowCount++;
                sheet.merge({col:1,row:rowCount},{col:2,row:rowCount});
                sheet.set(1, rowCount, 'Name'	);
                sheet.align(1, rowCount, 'center');
                sheet.font(1, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
      
      
                sheet.merge({col:3,row:rowCount},{col:4,row:rowCount});
                sheet.set(3, rowCount, contractor[0].name || " ");
                sheet.align(3, rowCount, 'center');
      
                sheet.merge({col:5,row:rowCount},{col:7,row:rowCount});
                sheet.set(5, rowCount, pmc[0].name || " ");
                sheet.align(5, rowCount, 'center');
      
                sheet.merge({col:8,row:rowCount},{col:9,row:rowCount});
                sheet.set(8, rowCount, client[0].name || " ");
                sheet.align(8, rowCount, 'center');
      
      
                rowCount++;
                sheet.merge({col:1,row:rowCount},{col:2,row:rowCount});
                sheet.set(1, rowCount, 'Date'	);
                sheet.align(1, rowCount, 'center');
                sheet.font(1, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
      
                sheet.merge({col:3,row:rowCount},{col:4,row:rowCount});
                sheet.set(3, rowCount, dateRange.vendorDate);
                sheet.align(3, rowCount, 'center');
      
                sheet.merge({col:5,row:rowCount},{col:7,row:rowCount});
                sheet.set(5, rowCount, dateRange.vendorDate);
                sheet.align(5, rowCount, 'center');
      
                sheet.merge({col:8,row:rowCount},{col:9,row:rowCount});
                sheet.set(8, rowCount, dateRange.vendorDate);
                sheet.align(8, rowCount, 'center');
                // }
                // data['reportName'] = 'Stringing';
                // excelConstants.saveReportNumber(data, function() {
                  callback(workbook);
                // })
                
              })
            });
          })
        });
      }
      else if( excelData.message && (data.type=="mail" || data.type=="download") ) {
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