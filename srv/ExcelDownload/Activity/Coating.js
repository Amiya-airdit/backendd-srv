var async = require('async');
var excelConstants = require('../MainFiles/excelConstants');
var commonFun = require('../MainFiles/form');
// const { coatingWidgetIds } = require('../../Common/commonFunction');
var dateRange;


var generateReport = function(workbook,data, projectDetails, callback) {
    excelConstants.fetchReportsData(data, "Coating", function(excelData) {
      if(Array.isArray(excelData) && excelData.length) {
        data['reportName'] = commonFun.reportNames.coating;
        data['formid'] = commonFun.forms.Coating.formId;
        excelConstants.fetchActivityProgress(data, function(progress) {
          var batchNoIndex = excelData.findIndex(x=>x[commonFun.coatingWidgetIds.batchNo_sleeveLot]);
          var batchNo = "";
          if(batchNoIndex>-1)
            batchNo = excelData[batchNoIndex][commonFun.coatingWidgetIds.batchNo_sleeveLot];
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
            var sheet = workbook.createSheet('Coating Report', 22, excelData.length+25);
            // Fill some data
            sheet.set(1, 1, '');
            sheet.set(2, 1, '');
            sheet.merge({col:3,row:1},{col:21,row:1});
      
            sheet.font(3, 1, {name:'Calibri',sz:'20',family:'3',scheme:'-',bold:'true'});
            sheet.set(3, 1, 'INSPECTION REPORT : FIELD JOINT COATING REPORT');

            sheet.align(3, 1, 'center');
            sheet.valign(3, 1, 'center');
            count = 1;
            sheet.height(1, 60);
            sheet.set(22, 1, '');
      
            let labels1 = ['SR NO.','JOINT NO.','PRE\nHEATING',	'VISUAL INSPECTION', 'PEEL TEST','Holiday\n Test','On Body',' ',' ',' ',' ',' ',' ',' ','Avg', 'On weld Seam', ' ',' ',' ','Avg', 'HOLIDAY\nTEST','REMARKS'];
            let labels2 = ['D/S',	'U/S'];
            let labels3 = ['3','6','9','12'];
            let projectInfo = ['Project', 'Client', 'Doc. No', 'Execution Partner', 'REVISION', 'Contractor', 'Report No.', 'LOCATION', 	'Report Generated Date', 'DIA OF PIPE', 'WEATHER', 'Sleeve Type', 'Batch No.', 'Primer Type', 'Batch No.'];
            let recordIds = ['Id_7664913491', 'Id_2735501675','Id_5691767824','Id_2301686949','Id_8453023560','Id_5238180658','Id_9825157255','Id_6845727228'];
            let pmc = projectDetails.pmcno || " ";
            let contractor = projectDetails.contractorno|| " ";
            let client = projectDetails.clientno|| " ";
            var today = new Date();
            var date = today.getDate()+'-'+(today.getMonth()+1)+'-'+today.getFullYear();
            // sheet.font(1, 8, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.merge({col:1,row:2},{col:22,row:2});
            // Project Details
            sheet.merge({col:1,row:3},{col:2,row:3});
            sheet.set(1, 3, projectInfo[0]);
            sheet.font(1, 3, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});

            sheet.merge({col:3,row:3},{col:22,row:3});
            sheet.set(3, 3, projectDetails.name);

      
      
            sheet.merge({col:1,row:4},{col:2,row:4});
            sheet.set(1, 4, projectInfo[1]);
            sheet.font(1, 4, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.merge({col:3,row:4},{col:17,row:4});
            sheet.set(3, 4, client[0].name || " ");
            sheet.merge({col:18,row:4},{col:19,row:4});
            sheet.set(18, 4, projectInfo[2]);
            sheet.font(18, 4, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.merge({col:20,row:4},{col:22,row:4});        
            sheet.set(20, 4, " ");

            sheet.merge({col:1,row:5},{col:2,row:5});
            sheet.set(1, 5, projectInfo[3]);
            sheet.font(1, 5, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.merge({col:3,row:5},{col:17,row:5});
            sheet.set(3, 5, pmc[0].name || " ");
            sheet.merge({col:18,row:5},{col:19,row:5});
            sheet.set(18, 5, projectInfo[4]);
            sheet.font(18, 5, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.merge({col:20,row:5},{col:22,row:5});        
            sheet.set(20, 5, " ");

            sheet.merge({col:1,row:6},{col:2,row:6});
            sheet.set(1, 6, projectInfo[5]);
            sheet.font(1, 6, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.merge({col:3,row:6},{col:17,row:6});
            sheet.set(3, 6, contractor[0].name || " ");
            sheet.merge({col:18,row:6},{col:19,row:6});
            sheet.set(18, 6, dateRange.reportNo?'':projectInfo[6]);
            sheet.font(18, 6, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.merge({col:20,row:6},{col:22,row:6});        
            sheet.set(20, 6, dateRange.reportNo?'':reportNo);

            sheet.merge({col:1,row:7},{col:2,row:7});
            sheet.set(1, 7, projectInfo[7]);
            sheet.font(1, 7, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.merge({col:3,row:7},{col:17,row:7});
            sheet.set(3, 7, " ");
            sheet.merge({col:18,row:7},{col:19,row:7});
            sheet.set(18, 7, projectInfo[8]);
            sheet.font(18, 7, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.merge({col:20,row:7},{col:22,row:7});        
            sheet.set(20, 7, date);


            sheet.merge({col:1,row:8},{col:2,row:8});
            sheet.set(1, 8, projectInfo[9]);
            sheet.font(1, 8, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.merge({col:3,row:8},{col:17,row:8});
            sheet.set(3, 8, projectDetails.pipediameter);
            sheet.merge({col:18,row:8},{col:19,row:8});
            sheet.set(18, 8, projectInfo[10]);
            sheet.font(18, 8, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.merge({col:20,row:8},{col:22,row:8});        
            sheet.set(20, 8, " ");

            sheet.merge({col:1,row:9},{col:2,row:9});
            sheet.set(1, 9, projectInfo[11]);
            sheet.font(1, 9, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.merge({col:3,row:9},{col:17,row:9});
            sheet.set(3, 9, "HTLP-80");
            sheet.merge({col:18,row:9},{col:19,row:9});
            sheet.set(18, 9, projectInfo[12]);
            sheet.font(18, 9, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.merge({col:20,row:9},{col:22,row:9});        
            sheet.set(20, 9, batchNo);

            sheet.merge({col:1,row:10},{col:2,row:10});
            sheet.set(1, 10, projectInfo[13]);
            sheet.font(1, 10, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.merge({col:3,row:10},{col:17,row:10});
            sheet.set(3, 10, "Epoxy part A,B");
            sheet.merge({col:18,row:10},{col:19,row:10});
            sheet.set(18, 10, projectInfo[14]);
            sheet.font(18, 10, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.merge({col:20,row:10},{col:22,row:10});        
            sheet.set(20, 10, " ");




            sheet.merge({col:1,row:11},{col:22,row:11});
            sheet.set(1, 11, '');
        
            async.forEachSeries(labels1, function(label, nextLabel) {
              sheet.font(count, 12, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
              sheet.wrap(count, 12, 'true');
              sheet.font(count, 13, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
              sheet.wrap(count, 13, 'true');
              sheet.font(count, 14, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
              sheet.wrap(count, 14, 'true');
              sheet.width(count, 20);
              sheet.height(12, 40);
              sheet.height(13, 30);
              sheet.height(14, 30);
              sheet.align(count, 12, 'center');
              sheet.align(count, 13, 'center');
              sheet.align(count, 14, 'center');
              sheet.valign(count, 12, 'center')
              sheet.valign(count, 13, 'center')
              sheet.valign(count, 14, 'center')
              count++;
              nextLabel();
            }, function(err1) {
              //Headers line 1
              sheet.merge({col:1,row:12},{col:1,row:14});
              sheet.set(1, 12, labels1[0]);

              sheet.merge({col:2,row:12},{col:2,row:14});
              sheet.set(2, 12, labels1[1]);

              sheet.merge({col:3,row:12},{col:3,row:14});
              sheet.set(3, 12, labels1[2]);

              sheet.merge({col:4,row:12},{col:4,row:14});
              sheet.set(4, 12, labels1[3]);

              sheet.merge({col:5,row:12},{col:5,row:14});
              sheet.set(5, 12, labels1[4]);

              sheet.merge({col:6,row:12},{col:6,row:14});
              sheet.set(6, 12, labels1[5]);

              sheet.merge({col:7,row:12},{col:14,row:12});
              sheet.set(7, 12, labels1[6]);

              sheet.merge({col:15,row:12},{col:15,row:14});
              sheet.set(15, 12, labels1[14]);

              sheet.merge({col:16,row:12},{col:19,row:13});
              sheet.set(16, 12, labels1[15]);

              sheet.merge({col:20,row:12},{col:20,row:14});
              sheet.set(20, 12, labels1[19]);

              sheet.merge({col:21,row:12},{col:21,row:14});
              sheet.set(21, 12, labels1[20]);

              sheet.merge({col:22,row:12},{col:22,row:14});
              sheet.set(22, 12, labels1[21]);

    
              //Headers line 2
              sheet.merge({col:7,row:13},{col:10,row:13});
              sheet.set(7, 13, labels2[0]);
              sheet.merge({col:11,row:13},{col:14,row:13});
              sheet.set(11, 13, labels2[1]);

              //Headers line 3
              sheet.set(7, 14, labels3[0]);
              sheet.set(8, 14, labels3[1]);
              sheet.set(9, 14, labels3[2]);
              sheet.set(10, 14, labels3[3]);

              sheet.set(11, 14, labels3[0]);
              sheet.set(12, 14, labels3[1]);
              sheet.set(13, 14, labels3[2]);
              sheet.set(14, 14, labels3[3]);

              sheet.set(16, 14, labels3[0]);
              sheet.set(17, 14, labels3[1]);
              sheet.set(18, 14, labels3[2]);
              sheet.set(19, 14, labels3[3]);



      
              let rowCount = 15;
              let recordCount = 1;
              var totalPressOFilm = 0;

              async.forEachSeries(excelData, function(excelRecord, nextRecord) {
                let record = excelRecord;
                let ds1 = (isNaN(parseFloat(record["Id_2814333402"]))) ? 0:parseFloat(record["Id_2814333402"]);
                let ds2 = (isNaN(parseFloat(record["Id_6563707532"]))) ? 0:parseFloat(record["Id_6563707532"]);
                let ds3 = (isNaN(parseFloat(record["Id_2887199683"]))) ? 0:parseFloat(record["Id_2887199683"]);
                let ds4 = (isNaN(parseFloat(record["Id_7308746299"]))) ? 0:parseFloat(record["Id_7308746299"]);
                let us1 = (isNaN(parseFloat(record["Id_1682855236"]))) ? 0:parseFloat(record["Id_1682855236"]);
                let us2 = (isNaN(parseFloat(record["Id_7849446109"]))) ? 0:parseFloat(record["Id_7849446109"]);
                let us3 = (isNaN(parseFloat(record["Id_3573985739"]))) ? 0:parseFloat(record["Id_3573985739"]);
                let us4 = (isNaN(parseFloat(record["Id_5476106569"]))) ? 0:parseFloat(record["Id_5476106569"]);
                let ws1 = (isNaN(parseFloat(record["Id_9108306705"]))) ? 0:parseFloat(record["Id_9108306705"]);
                let ws2 = (isNaN(parseFloat(record["Id_2235441804"]))) ? 0:parseFloat(record["Id_2235441804"]);
                let ws3 = (isNaN(parseFloat(record["Id_1351750691"]))) ? 0:parseFloat(record["Id_1351750691"]);
                let ws4 = (isNaN(parseFloat(record["Id_6109671173"]))) ? 0:parseFloat(record["Id_6109671173"]);
                
                let Avg1 = (ds1+ds2+ds3+ds4+us1+us2+us3+us4)/8;
                Avg1 = Avg1?Avg1.toFixed(2):"";
                let Avg2 = (ws1+ws2+ws3+ws4)/4;
                Avg2 = Avg2?Avg2.toFixed(2):"";

                if (record["Id_6830296061"] && !isNaN(parseFloat(record["Id_6830296061"])) ) {
                  totalPressOFilm = totalPressOFilm + parseFloat(record["Id_6830296061"]);
                } else {
                  totalPressOFilm = totalPressOFilm+ 0;
                }
                // Records
                sheet.set(1, rowCount, recordCount);
                sheet.set(2, rowCount, record["Id_5892295256"]);
                sheet.set(3, rowCount, record["Id_9883978062"]);
                sheet.set(4, rowCount, record["Id_6880531967"]);
                sheet.set(5, rowCount, record['Id_8783376716']);
                sheet.set(6, rowCount, record["Id_4604087300"]);
                sheet.set(7, rowCount, record["Id_2814333402"]);
                sheet.set(8, rowCount, record["Id_6563707532"]);
                sheet.set(9, rowCount, record["Id_2887199683"]);
                sheet.set(10, rowCount, record["Id_7308746299"]);
                sheet.set(11, rowCount, record["Id_1682855236"]);
                sheet.set(12, rowCount, record["Id_7849446109"]);
                sheet.set(13, rowCount, record["Id_3573985739"]);
                sheet.set(14, rowCount, record["Id_5476106569"]);
                sheet.set(15, rowCount, Avg1);
                sheet.set(16, rowCount, record["Id_9108306705"]);
                sheet.set(17, rowCount, record["Id_2235441804"]);
                sheet.set(18, rowCount, record["Id_1351750691"]);
                sheet.set(19, rowCount, record["Id_6109671173"]);
                sheet.set(20, rowCount, Avg2);
                sheet.set(21, rowCount, record["Id_4604087300"]);
                sheet.set(22, rowCount, " ");
                for(let i=1;i <= 22; i++) {
                  sheet.align(i, rowCount, 'center');
                }
                rowCount++;
                recordCount++;
                
                nextRecord();
                
              }, function(err2){
                
                sheet.merge({col:1,row:rowCount},{col:2,row:rowCount+1});
                sheet.set(1, rowCount, 'Progress');
                sheet.align(1, rowCount, 'center');
                sheet.valign(1, rowCount, 'center')
                sheet.font(1, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
      
                sheet.merge({col:3,row:rowCount},{col:5,row:rowCount});
                sheet.set(3, rowCount, dateRange.today);
                sheet.align(3, rowCount, 'center');
                sheet.font(3, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
      
                sheet.merge({col:6,row:rowCount},{col:11,row:rowCount});
                sheet.set(6, rowCount, dateRange.previous);
                sheet.align(6, rowCount, 'center');
                sheet.font(6, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
      
                sheet.merge({col:12,row:rowCount},{col:18,row:rowCount});
                sheet.set(12, rowCount, 'Cumulative');
                sheet.align(12, rowCount, 'center');
                sheet.font(12, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
      
                sheet.merge({col:19,row:rowCount},{col:22,row:rowCount});
                sheet.set(19, rowCount, 'PRESS-O-FILM');
                sheet.align(19, rowCount, 'center');
                sheet.font(19, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});

                rowCount++;
                
                sheet.merge({col:3,row:rowCount},{col:5,row:rowCount});
                sheet.set(3, rowCount, todayProgress);
                sheet.align(3, rowCount, 'center');
                sheet.font(3, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
      
                sheet.merge({col:6,row:rowCount},{col:11,row:rowCount});
                sheet.set(6, rowCount, previousProgress);
                sheet.align(6, rowCount, 'center');
                sheet.font(6, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
      
                sheet.merge({col:12,row:rowCount},{col:18,row:rowCount});
                sheet.set(12, rowCount, totalProgress);
                sheet.align(12, rowCount, 'center');
                sheet.font(12, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
      
                sheet.merge({col:19,row:rowCount},{col:22,row:rowCount});
                sheet.set(19, rowCount, totalPressOFilm.toFixed(2));
                sheet.align(19, rowCount, 'center');
                sheet.font(19, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});

                rowCount++;
                sheet.merge({col:1,row:rowCount},{col:22,row:rowCount});
                sheet.font(1, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
                sheet.set(1, rowCount, 'NOTE: PEEL TEST TO BE DONE AT RANDOM');

                rowCount++;
                sheet.merge({col:1,row:rowCount},{col:22,row:rowCount});
                sheet.font(1, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
                sheet.set(1, rowCount, 'REMARKS:');

                // if(!dateRange.reportNo) {

                  rowCount++;
                  sheet.merge({col:1,row:rowCount},{col:22,row:rowCount});
                  sheet.font(1, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
                  sheet.set(1, rowCount, 'CHECKED & REVIEVED BY');
                  sheet.align(1, rowCount, 'center');



                rowCount++;
                sheet.merge({col:1,row:rowCount},{col:3,row:rowCount});
                sheet.set(1, rowCount, '');
                sheet.align(1, rowCount, 'center');
      
                sheet.merge({col:4,row:rowCount},{col:12,row:rowCount});
                sheet.set(4, rowCount, 'Contractor');
                sheet.align(4, rowCount, 'center');
                sheet.font(4, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
      
                sheet.merge({col:13,row:rowCount},{col:12,row:rowCount});
                sheet.set(8, rowCount, 'Client');
                sheet.align(8, rowCount, 'center');
                sheet.font(8, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
             
                rowCount++;
                sheet.merge({col:1,row:rowCount},{col:3,row:rowCount});
                sheet.set(1, rowCount, 'Name'	);
                sheet.align(1, rowCount, 'center');
                sheet.font(1, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
      
      
                sheet.merge({col:4,row:rowCount},{col:12,row:rowCount});
                sheet.set(4, rowCount, contractor[0].name || " ");
                sheet.align(4, rowCount, 'center');
            
                sheet.merge({col:13,row:rowCount},{col:22,row:rowCount});
                sheet.set(13, rowCount, client[0].name || " ");
                sheet.align(13, rowCount, 'center');
      
      
                rowCount++;
                sheet.merge({col:1,row:rowCount},{col:3,row:rowCount});
                sheet.set(1, rowCount, 'Date'	);
                sheet.align(1, rowCount, 'center');
                sheet.font(1, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
      
                sheet.merge({col:4,row:rowCount},{col:12,row:rowCount});
                sheet.set(4, rowCount, dateRange.vendorDate);
                sheet.align(4, rowCount, 'center');
      
                sheet.merge({col:13,row:rowCount},{col:22,row:rowCount});
                sheet.set(13, rowCount, dateRange.vendorDate);
                sheet.align(13, rowCount, 'center');
                // }
                // data['reportName'] = 'Coating';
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