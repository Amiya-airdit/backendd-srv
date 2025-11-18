var async = require('async');
var excelConstants = require('../MainFiles/excelConstants');
var commonFun = require('../MainFiles/form');
var dateRange;


var generateReport = function(workbook,data, projectDetails, callback) {
    excelConstants.fetchWeldersData(data, function(excelData) {
      if(Array.isArray(excelData) && excelData.length) {
        data['reportName'] = commonFun.reportNames.welderPerformance;
        data['formid'] = commonFun.forms.WelderPerformanceReport.formId;
       
          dateRange = excelConstants.dateRangeCalculation(data);


          excelConstants.fetchReportNumber(data, function(reportNo) {
            if(dateRange.reportNo)
              reportNo = "";
              // Create a new worksheet with 10 columns and 12 rows
            var sheet = workbook.createSheet('Welder Performance Report', 14, excelData.length+25);
            // Fill some data
            sheet.set(1, 1, '');
            sheet.set(2, 1, '');
            sheet.merge({col:3,row:1},{col:12,row:1});
      
            sheet.font(3, 1, {name:'Calibri',sz:'20',family:'3',scheme:'-',bold:'true'});
            sheet.set(3, 1, 'Welder Performance Report');

            sheet.align(3, 1, 'center');
            sheet.valign(3, 1, 'center');
            count = 1;
            sheet.height(1, 60);
            sheet.set(13, 1, '');
            sheet.set(14, 1, '');
            

            let labels1 = ['Sr. No.','Name Of the Welder','Welder Number',	'Previous', 'Current','Joints Welded','RT',' ',' ',' ','UT',' ',' ',' '];
            let labels2 = ['Review', 'Accepted', 'Repair', '% Repair of RT', 'UT Taken', 'UT Accepted','Repair',	'% Repair of UT'];
            let projectInfo = ['Project Name', 'Client', 'Report Generated Date', 'Execution Partner', 'Period', 'Contractor'];
            // let recordIds = ['Id_7664913491', 'Id_2735501675','Id_5691767824','Id_2301686949','Id_8453023560','Id_5238180658','Id_9825157255','Id_6845727228'];
            let pmc = projectDetails.pmcno || " ";
            let contractor = projectDetails.contractorno|| " ";
            let client = projectDetails.clientno|| " ";
            var today = new Date();
            var date = today.getDate()+'-'+(today.getMonth()+1)+'-'+today.getFullYear();
            // sheet.font(1, 8, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.merge({col:1,row:2},{col:14,row:2});
            // Project Details
            sheet.merge({col:1,row:3},{col:2,row:3});
            sheet.set(1, 3, projectInfo[0]);
            sheet.font(1, 3, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});

            sheet.merge({col:3,row:3},{col:14,row:3});
            sheet.set(3, 3, projectDetails.name);

      
      
            sheet.merge({col:1,row:4},{col:2,row:4});
            sheet.set(1, 4, projectInfo[1]);
            sheet.font(1, 4, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.merge({col:3,row:4},{col:10,row:4});
            sheet.set(3, 4, client[0].name || " ");
            sheet.merge({col:11,row:4},{col:12,row:4});
            sheet.set(11, 4, projectInfo[2]);
            sheet.font(11, 4, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.merge({col:13,row:4},{col:14,row:4});        
            sheet.set(13, 4, date);

            sheet.merge({col:1,row:5},{col:2,row:5});
            sheet.set(1, 5, projectInfo[3]);
            sheet.font(1, 5, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.merge({col:3,row:5},{col:10,row:5});
            sheet.set(3, 5, pmc[0].name || " ");
            sheet.merge({col:11,row:5},{col:12,row:5});
            sheet.set(11, 5, projectInfo[4]);
            sheet.font(11, 5, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.merge({col:13,row:5},{col:14,row:5});
            sheet.set(13, 5, dateRange.vendorDate);

            sheet.merge({col:1,row:6},{col:2,row:6});
            sheet.set(1, 6, projectInfo[5]);
            sheet.font(1, 6, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.merge({col:3,row:6},{col:10,row:6});
            sheet.set(3, 6, contractor[0].name || " ");
            sheet.merge({col:11,row:6},{col:14,row:6});
            sheet.set(11, 6, " ");
            


            sheet.merge({col:1,row:7},{col:14,row:7});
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
      
              sheet.merge({col:6,row:8},{col:6,row:9});
              sheet.set(6, 8, labels1[5]);
                
              sheet.merge({col:7,row:8},{col:10,row:8});
              sheet.set(7, 8, labels1[6]);

              sheet.merge({col:11,row:8},{col:14,row:8});
              sheet.set(11, 8, labels1[10]);
      
      
              //Headers line 2
              sheet.set(7, 9, labels2[0]);
              sheet.set(8, 9, labels2[1]);
              sheet.set(9, 9, labels2[2]);
              sheet.set(10, 9, labels2[3]);
              sheet.set(11, 9, labels2[4]);
              sheet.set(12, 9, labels2[5]);
              sheet.set(13, 9, labels2[6]);
              sheet.set(14, 9, labels2[7]);
      
              let rowCount = 10;
              let recordCount = 1;
              var totalJoints = 0;
              var totalRepairs = 0;
              var totalRTAvailable = 0;
              var totalRTReviewed = 0;
              var totalRTRepairPercent = 0;
              var totalUTReviewed = 0;
              var totalUTRepaired = 0;
              var totalUTAccepted = 0;
              var totalUTRepairPercent = 0;

              async.forEachSeries(excelData, function(excelRecord, nextRecord) {
                // let record = excelRecord._doc;

                // Records
                sheet.set(1, rowCount, recordCount);
                sheet.set(2, rowCount, excelRecord["welderName"]);
                sheet.set(3, rowCount, excelRecord["welderId"]);
                sheet.set(4, rowCount, excelRecord["previously"]);
                sheet.set(5, rowCount, excelRecord["current"]);
                sheet.set(6, rowCount, excelRecord["jointsWelded"]);
                sheet.set(7, rowCount, excelRecord["RTReviewed"]);
                sheet.set(8, rowCount, excelRecord["RTAccepted"]);
                sheet.set(9, rowCount, excelRecord["RTRepair"]);
                sheet.set(10, rowCount, excelRecord["RTRepair%"]);;
                sheet.set(11, rowCount, excelRecord["UTReviewed"]);
                sheet.set(12, rowCount, excelRecord["UTAccepted"]);
                sheet.set(13, rowCount, excelRecord["UTRepair"]);
                sheet.set(14, rowCount, excelRecord["UTRepair%"]);
                for(let i=1;i <= 14; i++) {
                  sheet.align(i, rowCount, 'center');
                }
                rowCount++;
                recordCount++;
                totalJoints = totalJoints+excelRecord["current"]+excelRecord["previously"];
                totalRepairs = totalRepairs+excelRecord["RTRepair"]; 
                totalRTReviewed = totalRTReviewed+excelRecord["RTReviewed"];
                totalRTAvailable = totalRTAvailable+ excelRecord["RTAccepted"];
                totalUTReviewed = totalUTReviewed+ excelRecord["UTReviewed"];
                totalUTRepaired = totalUTRepaired + excelRecord["UTRepair"];
                totalUTAccepted = totalUTAccepted + excelRecord["UTAccepted"];
                nextRecord();
                
              }, function(err2){

                if(totalRTReviewed != 0) 
                totalRTRepairPercent = ((totalRepairs * 100)/ totalRTReviewed).toFixed(2);
                if(totalUTReviewed != 0) 
                totalUTRepairPercent = ((totalUTRepaired * 100)/ totalUTReviewed).toFixed(2);

                sheet.merge({col:1,row:rowCount},{col:3,row:rowCount});
                sheet.set(1, rowCount, 'Total Joints');
                sheet.align(1, rowCount, 'right');
                sheet.font(1, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});

                sheet.merge({col:4,row:rowCount},{col:5,row:rowCount});
                sheet.set(4, rowCount, ' ');


                sheet.set(6, rowCount, totalJoints); //total joints
                sheet.align(6, rowCount, 'center');

                sheet.set(7, rowCount, totalRTReviewed);
                sheet.align(7, rowCount, 'center');//total reviewed

                sheet.set(8, rowCount, totalRTAvailable);
                sheet.align(8, rowCount, 'center')

                sheet.set(9, rowCount, totalRepairs);
                sheet.align(9, rowCount, 'center');//total repair

                sheet.set(10, rowCount, totalRTRepairPercent);
                sheet.align(10, rowCount, 'center');

                sheet.set(11, rowCount, totalUTReviewed);
                sheet.align(11, rowCount, 'center');
                sheet.set(12, rowCount, totalUTAccepted);
                sheet.align(12, rowCount, 'center');
                sheet.set(13, rowCount, totalUTRepaired);
                sheet.align(13, rowCount, 'center');
                sheet.set(14, rowCount, totalUTRepairPercent);
                sheet.align(14, rowCount, 'center');


                // rowCount++;

                // sheet.merge({col:1,row:rowCount},{col:14,row:rowCount});
                // sheet.set(1, rowCount, '');

                rowCount++;


                sheet.merge({col:1,row:rowCount},{col:9,row:rowCount});
                sheet.set(1, rowCount, '');
                // if(!dateRange.reportNo) {
                rowCount++;
                sheet.merge({col:1,row:rowCount},{col:2,row:rowCount});
                sheet.set(1, rowCount, '');
                sheet.align(1, rowCount, 'center');
      
                sheet.merge({col:3,row:rowCount},{col:8,row:rowCount});
                sheet.set(3, rowCount, 'Contractor');
                sheet.align(3, rowCount, 'center');
                sheet.font(3, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
      
      
                sheet.merge({col:9,row:rowCount},{col:14,row:rowCount});
                sheet.set(9, rowCount, 'Execution Partner');
                sheet.align(9, rowCount, 'center');
                sheet.font(9, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
      
                rowCount++;
                sheet.merge({col:1,row:rowCount},{col:2,row:rowCount});
                sheet.set(1, rowCount, 'Name'	);
                sheet.align(1, rowCount, 'center');
                sheet.font(1, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
      
      
                sheet.merge({col:3,row:rowCount},{col:8,row:rowCount});
                sheet.set(3, rowCount, contractor[0].name || " ");
                sheet.align(3, rowCount, 'center');
      
                sheet.merge({col:9,row:rowCount},{col:14,row:rowCount});
                sheet.set(9, rowCount, pmc[0].name || " ");
                sheet.align(9, rowCount, 'center');
      
               
      
      
                rowCount++;
                sheet.merge({col:1,row:rowCount},{col:2,row:rowCount});
                sheet.set(1, rowCount, 'Date'	);
                sheet.align(1, rowCount, 'center');
                sheet.font(1, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
      
                sheet.merge({col:3,row:rowCount},{col:8,row:rowCount});
                sheet.set(3, rowCount, dateRange.vendorDate);
                sheet.align(3, rowCount, 'center');
      
                sheet.merge({col:9,row:rowCount},{col:14,row:rowCount});
                sheet.set(9, rowCount, dateRange.vendorDate);
                sheet.align(9, rowCount, 'center');
      
                
                // data['reportName'] = 'WelderPerformanceReport';
                // excelConstants.saveReportNumber(data, function() {
                  callback(workbook);
                // })
                
              })
            });
          })
        // });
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