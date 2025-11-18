var async = require('async');
var excelConstants = require('../MainFiles/excelConstants');
var commonFun = require('../MainFiles/form');
var dateRange;



var generateReport = function(workbook,data, projectDetails, callback) {  
    excelConstants.fetchReportsData(data, "RowCleaningandGrading", function(excelData) {
      if(Array.isArray(excelData) && excelData.length) {
        data['reportName'] = commonFun.reportNames.rowClearingAndGrading;
        data['formid'] = commonFun.forms.RowCleaningandGrading.formId;
        excelConstants.fetchActivityProgress(data, function(progress) {
          var todayProgress = 0;
          var previousProgress = 0;
          var totalProgress = 0;
          if(progress.length) {
            let today = progress[0].Today[0] || " ";
            let previous = progress[0].Previous[0] || " ";
            if(today.Total)
            todayProgress = parseFloat(today.Total);
            if(previous.Total)
            previousProgress = parseFloat(previous.Total);
          }

          totalProgress = todayProgress + previousProgress;
          dateRange = excelConstants.dateRangeCalculation(data);

          excelConstants.fetchReportNumber(data, function(reportNo) {
            if(dateRange.reportNo)
              reportNo = "";
            // Create a new worksheet with 10 columns and 12 rows
            var sheet = workbook.createSheet('Row Cleaning and Grading Report', 9, excelData.length+25);
            // Fill some data
            sheet.merge({col:1,row:1},{col:9,row:1});
            sheet.set(1, 1, '');

            sheet.set(1, 2, '');
            sheet.set(2, 2, '');
            sheet.merge({col:3,row:2},{col:7,row:2});
      
            sheet.font(3, 2, {name:'Calibri',sz:'20',family:'3',scheme:'-',bold:'true'});
            sheet.set(3, 2, 'ROW CLEARING AND GRADING REPORT');
            sheet.align(3, 2, 'center');
            sheet.valign(3, 2, 'center');
            count = 1;
            sheet.height(2, 60);
            sheet.set(8, 2, '');
            sheet.set(9, 2, '');
      
            let labels1 = ['Sr. No.','Chainage\n(m)','Section Length\n(m)',	'TERRAIN DETAILS (Normal/Rock/etc)',	'Details of Gap / Structure in/across ROW','Remarks','','',''];
            let labels2 = [ 'From',	'To', 'Name', 'Length (m)',	'Detail'];
            let projectInfo = ['Project','Report No.', 'Execution Partner','Report Generated Date', 'Contractor', 'Alignment Sheet No.',	'Date',	'Chainage From','to'];
            let recordIds = ['Id_2004413258', 'Id_8264407573','Id_8027990380','Id_1165307953','Id_1822160752','Id_6255608326','Id_2777651226','Id_2486305676'];
            let pmc = projectDetails.pmcno || " ";
            let contractor = projectDetails.contractorno|| " ";
            let client = projectDetails.clientno|| " ";
            let alignmentNo = excelData[0]['Id_8832547635']; ///aaaaaaaa/////
            var today = new Date();
            var date = today.getDate()+'-'+(today.getMonth()+1)+'-'+today.getFullYear();
            var date = today.getDate()+'-'+(today.getMonth()+1)+'-'+today.getFullYear(); /////aaaaaaaaaaa///
            // sheet.font(1, 8, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.merge({col:1,row:3},{col:9,row:3});
            // Project Details
            sheet.merge({col:1,row:4},{col:2,row:4});
            sheet.set(1, 4, projectInfo[0]);
            sheet.font(1, 4, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});

            sheet.merge({col:3,row:4},{col:5,row:4});
            sheet.set(3, 4, projectDetails.name);
            sheet.merge({col:6,row:4},{col:7,row:4});
            sheet.set(6, 4, dateRange.reportNo?'':projectInfo[1]);
            sheet.font(6, 4, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            
            sheet.merge({col:8,row:4},{col:9,row:4});
            sheet.set(8, 4, dateRange.reportNo?'':reportNo);
          
            sheet.merge({col:1,row:5},{col:2,row:5});
            sheet.set(1, 5, projectInfo[2]);
            sheet.font(1, 5, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.merge({col:3,row:5},{col:5,row:5});
            sheet.set(3, 5, pmc[0].name || " ");
            sheet.merge({col:6,row:5},{col:7,row:5});
            sheet.set(6, 5, projectInfo[3]);
            sheet.font(6, 5, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.merge({col:8,row:5},{col:9,row:5});
            sheet.set(8, 5, date);
      
            sheet.merge({col:1,row:6},{col:2,row:6});
            sheet.set(1, 6, projectInfo[4]);
            sheet.font(1, 6, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.merge({col:3,row:6},{col:5,row:6});
            sheet.set(3, 6, contractor[0].name || " ");
            sheet.merge({col:6,row:6},{col:7,row:6});
            sheet.set(6, 6, projectInfo[5]);
            sheet.font(6, 6, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            
            // sheet.set(9, 6, '');
            sheet.merge({col:8,row:6},{col:9,row:6});
            sheet.set(8, 6, alignmentNo);
      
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
              sheet.valign(count, 8, 'center');
              sheet.valign(count, 9, 'center');
              count++;
              nextLabel();
            }, function(err1) {
              //Headers line 1
              sheet.merge({col:1,row:8},{col:1,row:9});
              sheet.set(1, 8, labels1[0]);
      
              sheet.merge({col:2,row:8},{col:3,row:8});
              sheet.set(2, 8, labels1[1]);
              
              sheet.merge({col:4,row:8},{col:4,row:9});
              sheet.set(4, 8, labels1[2]);
      
              sheet.merge({col:5,row:8},{col:5,row:9});
              sheet.set(5, 8, labels1[3]);
      
              sheet.merge({col:6,row:8},{col:8,row:8});
              sheet.set(6, 8, labels1[4]);
      
              sheet.merge({col:9,row:8},{col:9,row:9});
              sheet.set(9, 8, labels1[5]);
      
      
              //Headers line 2
              sheet.set(2, 9, labels2[0]);
              sheet.set(3, 9, labels2[1]);
              sheet.set(6, 9, labels2[2]);
              sheet.set(7, 9, labels2[3]);
              sheet.set(8, 9, labels2[4]);
      
              let rowCount = 10;
              let recordCount = 1;
              var cummulative = 0;

              async.forEachSeries(excelData, function(excelRecord, nextRecord) {
                let record = excelRecord;/////aaaaaaaaaa//
                if (record[recordIds[2]] && parseFloat(record[recordIds[2]]) != NaN) {
                  cummulative = cummulative + parseFloat(record[recordIds[2]]);
                } else {
                  cummulative = cummulative+ 0;
                }
                if(record["Id_5714191587"] && record["Id_5714191587"].length > 0) {
                  async.forEachSeries(record["Id_5714191587"], function(structureObj, nextStructureObj) {
                    sheet.set(1, rowCount, recordCount);
                    sheet.set(2, rowCount, record[recordIds[0]]);
                    sheet.set(3, rowCount, record[recordIds[1]]);
                    sheet.set(4, rowCount, isNaN(parseFloat(record[recordIds[2]]))?record[recordIds[2]]:parseFloat(record[recordIds[2]]).toFixed(2));
                    sheet.set(5, rowCount, record[recordIds[3]]);
                    sheet.set(6, rowCount, structureObj[recordIds[4]]);
                    sheet.set(7, rowCount, isNaN(parseFloat(structureObj[recordIds[5]]))?structureObj[recordIds[5]]:parseFloat(structureObj[recordIds[5]]).toFixed(2));
                    sheet.set(8, rowCount, structureObj[recordIds[6]]);
                    sheet.set(9, rowCount, record[recordIds[7]]);

                    for(let i=1;i <= 10; i++) {
                      sheet.align(i, rowCount, 'center');
                    }
                    rowCount++;
                    recordCount++;
                    nextStructureObj();
                  },function(err) {
                    nextRecord();
                  })
                  
                  
                } else {
                  sheet.set(1, rowCount, recordCount);
                  sheet.set(2, rowCount, record[recordIds[0]]);
                  sheet.set(3, rowCount, record[recordIds[1]]);
                  sheet.set(4, rowCount, record[recordIds[2]]);
                  sheet.set(5, rowCount, record[recordIds[3]]);
                  sheet.set(6, rowCount, "");
                  sheet.set(7, rowCount, "");
                  sheet.set(8, rowCount, "");
                  sheet.set(9, rowCount, record[recordIds[7]]);
                  for(let i=1;i <= 10; i++) {
                    sheet.align(i, rowCount, 'center');
                  }
                  rowCount++;
                  recordCount++;
                  nextRecord();
                }
                
                
              }, function(err2){
      
                sheet.set(1, rowCount, 'Total');
                sheet.align(1, rowCount, 'center');
                sheet.font(1, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
                sheet.set(4, rowCount, parseFloat(cummulative).toFixed(2));
                sheet.align(4, rowCount, 'center');
                rowCount++;
      
                sheet.merge({col:1,row:rowCount},{col:2,row:rowCount+1});
                sheet.set(1, rowCount, 'Progress');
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
      
                sheet.set(7, rowCount, '');
                sheet.align(7, rowCount, 'center');
                sheet.font(7, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
      
                sheet.merge({col:8,row:rowCount},{col:9,row:rowCount});
                sheet.set(8, rowCount, 'Cumulative');
                sheet.align(8, rowCount, 'center');
                sheet.font(8, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
      
                rowCount++;
      
                sheet.merge({col:3,row:rowCount},{col:4,row:rowCount});
                sheet.set(3, rowCount, todayProgress.toFixed(2));
                sheet.align(3, rowCount, 'center');
                sheet.merge({col:5,row:rowCount},{col:6,row:rowCount});
                sheet.set(5, rowCount, previousProgress.toFixed(2));
                sheet.align(5, rowCount, 'center');
                sheet.set(7, rowCount, '');
                sheet.align(7, rowCount, 'center');
                sheet.merge({col:8,row:rowCount},{col:9,row:rowCount});
                sheet.set(8, rowCount, parseFloat(totalProgress).toFixed(2));
                sheet.font(8, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
                sheet.align(8, rowCount, 'center');
      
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
                  sheet.set(3, rowCount, contractor[0].name || "");
                  sheet.align(3, rowCount, 'center');
        
                  sheet.merge({col:5,row:rowCount},{col:7,row:rowCount});
                  sheet.set(5, rowCount, pmc[0].name || "");
                  sheet.align(5, rowCount, 'center');
        
                  sheet.merge({col:8,row:rowCount},{col:9,row:rowCount});
                  sheet.set(8, rowCount, client[0].name || "");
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
                  console.log("excel3");
                  callback(workbook);
              })
            });


          })
        })
      }
      else if(excelData.message && (data.type=="mail" || data.type=="download")) {
        callback({message:commonFun.messages.noDataFound,status:commonFun.statusCodes.noDataStatusCode});
      }
      else{
        callback(workbook);        
      }
        
    });
}


module.exports = {
    generateReport: generateReport
}