var async = require('async');
var excelConstants = require('../MainFiles/excelConstants');
var commonFun = require('../MainFiles/form');
var firstRow = 1;
var firstColumn = 1;
var dateRange;


var generateReport = function(workbook,data, projectDetails, callback) {
    excelConstants.fetchReportsData(data, "Lowering", function(excelData) {
      if (Array.isArray(excelData) && excelData.length> 0) {
        data['reportName'] = commonFun.reportNames.lowering;
        data['formid'] = commonFun.forms.Lowering.formId;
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
            let todayNos = progress[0].TodaySections[0] || " ";
            let previousNos = progress[0].PreviousSections[0] || " ";

            if(today.Total)
            todayProgress = parseFloat(today.Total);
            if(previous.Total)
            previousProgress = parseFloat(previous.Total);
            if(todayNos.totalSections)
            todayNoProgress = parseFloat(todayNos.totalSections);
            if(previousNos.totalSections)
            previousNoProgress = parseFloat(previousNos.totalSections);
          }
          totalProgress = todayProgress + previousProgress;
          totalNoProgress = todayNoProgress + previousNoProgress;
          dateRange = excelConstants.dateRangeCalculation(data);

          
         
          excelConstants.fetchReportNumber(data, function(reportNo) {
            if(dateRange.reportNo)
              reportNo = "";
        
            // Create a new worksheet with 10 columns and 12 rows
            var sheet = workbook.createSheet('Lowering Report', 12, excelData.length+30);
            // Fill some data
            sheet.merge({col:1,row:2},{col:3,row:2});
            sheet.set(1, 2, '');
            sheet.merge({col:4,row:2},{col:11,row:2});

            
            sheet.font(4, 2, {name:'Calibri',sz:'20',family:'3',scheme:'-',bold:'true'});
            sheet.set(4, 2, 'LOWERING REPORT');
            sheet.align(4, 2, 'center');
            sheet.valign(4, 2, 'center');
            count = 1;
            sheet.height(2, 60);
            sheet.set(12, 2, '');
      
            labels1 = ['Sr. No.','Chainage (m)','', 'Joint No.(s)',	'Section\nLength\n(m)', 'Bottom\nTrench\nSurface','Padding','Cover','Utility','Distance from\nother utilities\n(m)', 'Holiday Test\nCheck','Remarks'];
            labels2 = [ '','From','To'];
            projectInfo = ['Project Name', 'Client', 'Execution Partner', 'Doc. No.', 'Contractor', 'Report Generated Date', 'Pipe size & Thickness', 'Report No.', 'Material Grade', 'Weather'];
            recordIds = ['Id_5706082250', 'Id_9497321496','Id_2736750530','Id_2968391615','Id_6969473118','Id_4254761413','Id_9370696042','Id_4343725966','Id_7288750439','Id_3691335410','Id_8660476654'];
      
            let pmc = projectDetails.pmcno || " ";
            let contractor = projectDetails.contractorno || " ";
            let client = projectDetails.clientno || " ";
            var today = new Date();
            var date = today.getDate()+'-'+(today.getMonth()+1)+'-'+today.getFullYear();

            sheet.merge({col:1,row:3},{col:12,row:3});
            // Project Details
            sheet.merge({col:1,row:4},{col:3,row:4});
            sheet.set(1, 4, projectInfo[0]);
            sheet.font(1, 4, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.merge({col:4,row:4},{col:12,row:4});
            sheet.set(4, 4, projectDetails.name);

            sheet.merge({col:1,row:5},{col:3,row:5});
            sheet.set(1, 5, projectInfo[1]);
            sheet.font(1, 5, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.merge({col:4,row:5},{col:8,row:5});
            sheet.set(4, 5, client[0].name || " ");
            sheet.set(9, 5, dateRange.reportNo?'':projectInfo[7]);
            sheet.font(9, 5, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.merge({col:10,row:5},{col:12,row:5});        
            sheet.set(10, 5, dateRange.reportNo?'':reportNo);
      
            sheet.merge({col:1,row:6},{col:3,row:6});
            sheet.set(1, 6, projectInfo[2]);
            sheet.font(1, 6, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.merge({col:4,row:6},{col:8,row:6});
            sheet.set(4, 6, pmc[0].name || " ");
            sheet.set(9, 6, projectInfo[3]);
            sheet.font(9, 6, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.merge({col:10,row:6},{col:12,row:6});        
            sheet.set(10, 6, '');

            sheet.merge({col:1,row:7},{col:3,row:7});
            sheet.set(1, 7, projectInfo[4]);
            sheet.font(1, 7, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.merge({col:4,row:7},{col:8,row:7});
            sheet.set(4, 7, contractor[0].name || " ");
            sheet.set(9, 7, projectInfo[5]);
            sheet.font(9, 7, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.merge({col:10,row:7},{col:12,row:7});        
            sheet.set(10, 7, date);

            
            sheet.merge({col:1,row:8},{col:12,row:8});
            sheet.set(1, 8, '');
        
            async.forEachSeries(labels1, function(label, nextLabel) {
              sheet.font(count, 9, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
              sheet.wrap(count, 9, 'true');
              sheet.font(count, 10, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
              sheet.wrap(count, 10, 'true');
              sheet.width(count, 20);
              sheet.height(9, 40);
              sheet.height(10, 30);
              sheet.align(count, 9, 'center');
              sheet.align(count, 10, 'center');
              sheet.valign(count, 9, 'center')
              sheet.valign(count, 10, 'center')
              count++;
              nextLabel();
            }, function(err1) {
              //Headers line 1
              sheet.merge({col:1,row:9},{col:1,row:10});
              sheet.set(1, 9, labels1[0]);

              sheet.merge({col:2,row:9},{col:3,row:9});
              sheet.set(2, 9, labels1[1]);

              sheet.merge({col:4,row:9},{col:4,row:10});
              sheet.set(4, 9, labels1[3]);
              
              sheet.merge({col:5,row:9},{col:5,row:10});
              sheet.set(5, 9, labels1[4]);

              sheet.merge({col:6,row:9},{col:6,row:10});
              sheet.set(6, 9, labels1[5]);
                
              sheet.merge({col:7,row:9},{col:7,row:10});
              sheet.set(7, 9, labels1[6]);

              sheet.merge({col:8,row:9},{col:8,row:10});
              sheet.set(8, 9, labels1[7]);

              sheet.merge({col:9,row:9},{col:9,row:10});
              sheet.set(9, 9, labels1[8]);

              sheet.merge({col:10,row:9},{col:10,row:10});
              sheet.set(10, 9, labels1[9]);

              sheet.merge({col:11,row:9},{col:11,row:10});
              sheet.set(11, 9, labels1[10]);

              sheet.merge({col:12,row:9},{col:12,row:10});
              sheet.set(12, 9, labels1[11]);
      
      
              //Headers line 2
              sheet.set(2, 10, labels2[1]);
              sheet.set(3, 10, labels2[2]);
              //sheet.set(4, 10, labels2[3]);
              //sheet.set(5, 10, labels2[4]);
      
              let rowCount = 11;
              let recordCount = 1;
              var fieldProblems = [];
              var cummulative = 0;

              async.forEachSeries(excelData, function(excelRecord, nextRecord) {
                let record = excelRecord;
                if (record[recordIds[3]] && parseFloat(record[recordIds[3]]) != NaN) {
                  cummulative = cummulative + parseFloat(record[recordIds[3]]);
                } else {
                  cummulative = cummulative+ 0;
                }
                // Records
                if(record[commonFun.loweringWidgetIds.fieldProblem])
                  fieldProblems.push(record[commonFun.loweringWidgetIds.fieldProblem]);
                 // console.log(record[recordIds[2]].toString().replace(/,/g,"\n"))
                 // console.log(record[recordIds[2]])
                sheet.set(1, rowCount, recordCount);
                sheet.set(2, rowCount, record[recordIds[0]]);
                sheet.set(3, rowCount, record[recordIds[1]]);
                sheet.height(rowCount, record[recordIds[2]]!=undefined?18*record[recordIds[2]].length:" ");
                sheet.set(4, rowCount, record[recordIds[2]]!=undefined?record[recordIds[2]].toString().replace(/,/g,"\n"):" ");
                sheet.set(5, rowCount, isNaN(parseFloat(record[recordIds[3]]))?record[recordIds[3]]:parseFloat(record[recordIds[3]]).toFixed(2));
                sheet.set(6, rowCount, record[recordIds[4]]);
                sheet.set(7, rowCount, record[recordIds[5]]);
                sheet.set(8, rowCount, record[recordIds[6]]);
                sheet.set(9, rowCount, record[recordIds[7]]);
                sheet.set(10, rowCount, record[recordIds[8]]);
                sheet.set(11, rowCount, record[recordIds[9]]);
                sheet.set(12, rowCount, record[recordIds[10]]);
                //sheet.set(13, rowCount, record[recordIds[11]]);
                for(let i=1;i <= 12; i++) {
                  sheet.align(i, rowCount, 'center');
                  sheet.wrap(i,rowCount , 'true');
                }
                rowCount++;
                recordCount++;
                nextRecord();
                
              }, function(err2){
                
                sheet.set(1, rowCount, 'Total');
                sheet.align(1, rowCount, 'center');
                
                sheet.font(1, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
                sheet.set(5, rowCount, parseFloat(cummulative).toFixed(2));
                sheet.align(5, rowCount, 'center');
                rowCount++;

                sheet.merge({col:1,row:rowCount},{col:12,row:rowCount});
                sheet.set(1, rowCount, '');

                rowCount++;
                sheet.merge({col:1,row:rowCount},{col:3,row:rowCount});
                sheet.set(1, rowCount, 'Progress');
                sheet.align(1, rowCount, 'center');
                sheet.font(1, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
      
      
                sheet.merge({col:4,row:rowCount},{col:6,row:rowCount});
                sheet.set(4, rowCount, dateRange.today);
                sheet.align(4, rowCount, 'center');
                sheet.font(4, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
      
                sheet.merge({col:7,row:rowCount},{col:9,row:rowCount});
                sheet.set(7, rowCount, dateRange.previous);
                sheet.align(7, rowCount, 'center');
                sheet.font(7, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});

                sheet.set(10, rowCount, '');
                sheet.set(11, rowCount, '');

                sheet.merge({col:11,row:rowCount},{col:12,row:rowCount});
                sheet.set(11, rowCount, 'Cumulative');
                sheet.align(11, rowCount, 'center');
                sheet.font(11, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
      
                rowCount++;
      
                sheet.merge({col:1,row:rowCount},{col:3,row:rowCount});
                sheet.set(1, rowCount, 'No. of Section');
                sheet.align(1, rowCount, 'center');
                sheet.font(1, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
      
                sheet.merge({col:4,row:rowCount},{col:6,row:rowCount});
                sheet.set(4, rowCount, todayNoProgress );
                sheet.align(4, rowCount, 'center');
      
                sheet.merge({col:7,row:rowCount},{col:9,row:rowCount});
                sheet.set(7, rowCount, previousNoProgress );
                sheet.align(7, rowCount, 'center');
                
                sheet.set(10, rowCount, '');
                sheet.set(11, rowCount, '');

                sheet.merge({col:11,row:rowCount},{col:12,row:rowCount});
                sheet.set(11, rowCount, totalNoProgress );
                sheet.align(11, rowCount, 'center');
                
                

                rowCount++;
                sheet.merge({col:1,row:rowCount},{col:3,row:rowCount});
                sheet.set(1, rowCount, 'Length (m)');
                sheet.align(1, rowCount, 'center');
                sheet.font(1, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
      
                sheet.merge({col:4,row:rowCount},{col:6,row:rowCount});
                sheet.set(4, rowCount, todayProgress.toFixed(2) );
                sheet.align(4, rowCount, 'center');
      
                sheet.merge({col:7,row:rowCount},{col:9,row:rowCount});
                sheet.set(7, rowCount, previousProgress.toFixed(2) );
                sheet.align(7, rowCount, 'center');
                
                sheet.set(10, rowCount, '');
                sheet.set(11, rowCount, '');

                sheet.merge({col:11,row:rowCount},{col:12,row:rowCount});
                sheet.set(11, rowCount, totalProgress.toFixed(2) );
                sheet.align(11, rowCount, 'center');
                sheet.font(11, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
                rowCount++;

                sheet.merge({col:1,row:rowCount},{col:12,row:rowCount});
                sheet.set(1, rowCount, 'Field Problem (if any) : '+ fieldProblems.toString());
                sheet.align(1, rowCount, 'left');
                sheet.font(1, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});


                // rowCount++;

                // sheet.merge({col:1,row:rowCount},{col:13,row:rowCount});
                // sheet.set(1, rowCount, 'Remarks : ');
                // sheet.align(1, rowCount, 'left');
                // sheet.font(1, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});

                rowCount++;
                sheet.merge({col:1,row:rowCount},{col:12,row:rowCount+6});
                sheet.set(1, rowCount, 'Note : \n 1. Mention Reference data for As built drawing on back side of the report. \n 2. When laid parallel to any existing underground cable, drain or other utilities, the pipeline or main shall be laid with a clear distance of at least 300 mm from existing utility. \n 3. When a buried steel pipeline or main has to cross any existing underground pipeline, cable, drain or other services, the pipeline shall be laid at least 300 mm below from such services. \n 4. While laying more than one new hydrocarbon pipelines or mains in the same trench, clear separation of minimum 500 mm shall be maintained between adjacent pipelines. \n 5. Minimum 03 meter separation to be maintained between the steel pipe line and footing of transmission tower (Note the actual distance in the remarks column).');
                sheet.align(1, rowCount, 'left');
                sheet.wrap(1, rowCount, 'true')


                // if(!dateRange.reportNo) {

                rowCount = rowCount+7;
                sheet.set(1, rowCount, '');
      
                sheet.merge({col:2,row:rowCount},{col:7,row:rowCount});
                sheet.set(2, rowCount, 'Contractor');
                sheet.align(2, rowCount, 'center');
                sheet.font(2, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
      
                sheet.merge({col:8,row:rowCount},{col:12,row:rowCount});
                sheet.set(8, rowCount, 'Client');
                sheet.align(8, rowCount, 'center');
                sheet.font(8, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
      
                rowCount++;
                sheet.set(1, rowCount, 'Name'	);
                sheet.align(1, rowCount, 'center');
                sheet.font(1, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
      
                sheet.merge({col:2,row:rowCount},{col:7,row:rowCount});
                sheet.set(2, rowCount, contractor[0].name || " ");
                sheet.align(2, rowCount, 'center');
      
                sheet.merge({col:8,row:rowCount},{col:12,row:rowCount});
                sheet.set(8, rowCount, client[0].name || " ");
                sheet.align(8, rowCount, 'center');
      
                rowCount++;
                sheet.set(1, rowCount, 'Date'	);
                sheet.align(1, rowCount, 'center');
                sheet.font(1, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
      
                sheet.merge({col:2,row:rowCount},{col:7,row:rowCount});
                sheet.set(2, rowCount, dateRange.vendorDate);
                sheet.align(2, rowCount, 'center');
      
                sheet.merge({col:8,row:rowCount},{col:12,row:rowCount});
                sheet.set(8, rowCount, dateRange.vendorDate);
                sheet.align(8, rowCount, 'center');
                // }
                // data['reportName'] = 'Lowering';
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

      } else {
        callback(workbook);
      }
    });
}


module.exports = {
    generateReport: generateReport
}