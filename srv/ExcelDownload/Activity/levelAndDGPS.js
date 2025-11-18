var async = require('async');
var excelConstants = require('../MainFiles/excelConstants');
var commonFun = require('../MainFiles/form');
var dateRange;


var generateReport = function(workbook,data, projectDetails, callback) {
    excelConstants.fetchLevelAndDGPSData(data, function(excelData) {
      if(Array.isArray(excelData) && excelData.length) {
        data['reportName'] = commonFun.reportNames.levelAndDGPS;
        data['formid'] = commonFun.levelAndDGPS.formId;
        dateRange = excelConstants.dateRangeCalculation(data);      
          excelConstants.fetchReportNumber(data, function(reportNo) {
            if(dateRange.reportNo)
              reportNo = "";
              // Create a new worksheet with 10 columns and 12 rows
            var sheet = workbook.createSheet('Level And DGPS Report', 10, excelData.length+25);
            // Fill some data
            sheet.set(1, 1, '');
            sheet.set(2, 1, '');
            sheet.merge({col:3,row:1},{col:7,row:1});
      
            sheet.font(3, 1, {name:'Calibri',sz:'20',family:'3',scheme:'-',bold:'true'});
            sheet.set(3, 1, 'INSPECTION REPORT FOR  LEVEL & GPS RECORD AFTER LOWERING');

            sheet.align(3, 1, 'center');
            sheet.valign(3, 1, 'center');
            count = 1;
            sheet.height(1, 60);
            sheet.set(10, 1, '');
      
            let labels1 = ['Sr. No.','KM','Joint Number','Length','GPS Coordinate Details',' ', 'Trench Depth','Pipe Top Level','Warning Mat Level','Remarks'];
            let labels2 = ['Latitude','Longitude'];
          //  let labels3 = ['3','6','9','12'];
            let projectInfo = ['Project Name', 'Client', 'Format No.', 'Execution Partner', 'Report No.', 'Contractor','Date', 'Pipe Dia & thickness'];
            let pmc = projectDetails.pmcno || " ";
            let contractor = projectDetails.contractorno|| " ";
            let client = projectDetails.clientno|| " ";
            var today = new Date();
            var date = today.getDate()+'-'+(today.getMonth()+1)+'-'+today.getFullYear();
            // sheet.font(1, 8, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.merge({col:1,row:2},{col:10,row:2});
            // Project Details
            sheet.merge({col:1,row:3},{col:2,row:3});
            sheet.set(1, 3, projectInfo[0]);
            sheet.font(1, 3, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});

            sheet.merge({col:3,row:3},{col:10,row:3});
            sheet.set(3, 3, projectDetails.name);

      
      
            sheet.merge({col:1,row:4},{col:2,row:4});
            sheet.set(1, 4, projectInfo[1]);
            sheet.font(1, 4, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.merge({col:3,row:4},{col:5,row:4});
            sheet.set(3, 4, client[0].name || " ");

            sheet.merge({col:1,row:7},{col:2,row:7});
            sheet.set(1, 7, projectInfo[7]);
            sheet.font(1, 7, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.merge({col:3,row:7},{col:10,row:7});
            sheet.set(3, 7, " ");

            sheet.merge({col:6,row:4},{col:7,row:4});
            sheet.set(6, 4, projectInfo[2]);
            sheet.merge({col:8,row:4},{col:10,row:4}); 
            sheet.font(6, 4, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.merge({col:8,row:5},{col:10,row:5});        
            sheet.set(8, 5, date);

            sheet.merge({col:1,row:5},{col:2,row:5});
            sheet.set(1, 5, projectInfo[3]);
            sheet.font(1, 5, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.merge({col:3,row:5},{col:5,row:5});
            sheet.set(3, 5, pmc[0].name || " ");
            sheet.merge({col:6,row:6},{col:7,row:6});
            sheet.set(6, 6, dateRange.reportNo?'':projectInfo[4]);
            sheet.font(6, 6, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.merge({col:8,row:6},{col:10,row:6});
            sheet.set(8, 6, dateRange.reportNo?'':reportNo);

            sheet.merge({col:1,row:6},{col:2,row:6});
            sheet.set(1, 6, projectInfo[5]);
            sheet.font(1, 6, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.merge({col:3,row:6},{col:5,row:6});
            sheet.set(3, 6, contractor[0].name || " ");
            sheet.merge({col:6,row:5},{col:7,row:5});
            sheet.set(6, 5, projectInfo[6]);
            sheet.font(6, 5, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.merge({col:9,row:6},{col:10,row:6});
            sheet.set(10, 6, '');


            sheet.merge({col:1,row:8},{col:10,row:8});
            sheet.set(1, 7, '');
        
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

              sheet.merge({col:2,row:9},{col:2,row:10});
              sheet.set(2, 9, labels1[1]);

              sheet.merge({col:3,row:9},{col:3,row:10});
              sheet.set(3, 9, labels1[2]);

              sheet.merge({col:4,row:9},{col:4,row:10});
              sheet.set(4, 9, labels1[3]);

              sheet.merge({col:5,row:9},{col:6,row:9});
              sheet.set(5, 9, labels1[4]);

              sheet.merge({col:7,row:9},{col:7,row:10});
              sheet.set(7, 9, labels1[6]);

              sheet.merge({col:8,row:9},{col:8,row:10});
              sheet.set(8, 9, labels1[7]);

              sheet.merge({col:9,row:9},{col:9,row:10});
              sheet.set(9, 9, labels1[8]);

              sheet.merge({col:10,row:9},{col:10,row:10});
              sheet.set(10, 9, labels1[9]);


    
              //Headers line 2
              sheet.merge({col:5,row:14},{col:5,row:14});
              sheet.set(5, 10, labels2[0]);
              sheet.merge({col:6,row:14},{col:6,row:14});
              sheet.set(6, 10, labels2[1]);

              //Headers line 3
            //   sheet.set(7, 14, labels3[0]);
            //   sheet.set(8, 14, labels3[1]);
            //   sheet.set(9, 14, labels3[2]);
            //   sheet.set(10, 14, labels3[3]);

            //   sheet.set(11, 14, labels3[0]);
            //   sheet.set(12, 14, labels3[1]);
            //   sheet.set(13, 14, labels3[2]);
            //   sheet.set(14, 14, labels3[3]);

            //   sheet.set(16, 14, labels3[0]);
            //   sheet.set(17, 14, labels3[1]);
            //   sheet.set(18, 14, labels3[2]);
            //   sheet.set(19, 14, labels3[3]);



      
              let rowCount = 11;
              let recordCount = 1;
              var totalPressOFilm = 0;

              async.forEachSeries(excelData, function(excelRecord, nextRecord) {
                let record = JSON.parse(JSON.stringify(excelRecord));
              
                var lat = " ";
                var long = " ";
                if(record.geoData){
                    long=record.geoData.geometry!=undefined?record.geoData.geometry.coordinates[0]:" "
                    lat=record.geoData.geometry!=undefined?record.geoData.geometry.coordinates[1]:" "
                }
               // var lat = record.geoData ? record.geoData.geometry.coordinates[0] : " "
                //var long = record.geoData ? record.geoData.geometry.coordinates[1] : " "
                // Records
                sheet.set(1, rowCount, recordCount);
                sheet.set(2, rowCount, record.km);
                sheet.set(3, rowCount, record.jointNo);
                sheet.set(4, rowCount, record.length);
                sheet.set(5, rowCount, lat);
                sheet.set(6, rowCount, long);
                sheet.set(7, rowCount, record.trenchDepth);
                sheet.set(8, rowCount, record.topCover);
                sheet.set(9, rowCount, record.warningMatLevel);
                sheet.set(10, rowCount, " ");
                for(let i=1;i <= 10; i++) {
                  sheet.align(i, rowCount, 'center');
                }
                rowCount++;
                recordCount++;
                
                nextRecord();
                
              }, function(err2){
                
               
                rowCount++;
                
              
                sheet.merge({col:1,row:rowCount},{col:10,row:rowCount});
                sheet.font(1, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
                sheet.set(1, rowCount, 'REMARKS:');

                // if(!dateRange.reportNo) {
                    rowCount++;
                 
                sheet.merge({col:3,row:rowCount},{col:6,row:rowCount});
                sheet.set(3, rowCount, 'Contractor');
                sheet.align(3, rowCount, 'center');
                sheet.font(3, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
      
                sheet.merge({col:7,row:rowCount},{col:10,row:rowCount});
                sheet.set(7, rowCount, 'Client');
                sheet.align(7, rowCount, 'center');
                sheet.font(7, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
             
                rowCount++;
                sheet.merge({col:1,row:rowCount},{col:2,row:rowCount});
                sheet.set(1, rowCount, 'Name'	);
                sheet.align(1, rowCount, 'center');
                sheet.font(1, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
      
      
                sheet.merge({col:3,row:rowCount},{col:6,row:rowCount});
                sheet.set(3, rowCount, contractor[0].name || " ");
                sheet.align(3, rowCount, 'center');
            
                sheet.merge({col:7,row:rowCount},{col:10,row:rowCount});
                sheet.set(7, rowCount, client[0].name || " ");
                sheet.align(7, rowCount, 'center');
      
      
                rowCount++;
                sheet.merge({col:1,row:rowCount},{col:2,row:rowCount});
                sheet.set(1, rowCount, 'Date'	);
                sheet.align(1, rowCount, 'center');
                sheet.font(1, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
      
                sheet.merge({col:3,row:rowCount},{col:6,row:rowCount});
                sheet.set(3, rowCount, dateRange.vendorDate);
                sheet.align(3, rowCount, 'center');
      
                sheet.merge({col:7,row:rowCount},{col:10,row:rowCount});
                sheet.set(7, rowCount, dateRange.vendorDate);
                sheet.align(7, rowCount, 'center');
               
                  callback(workbook);
             
                
              })
            });
          })
        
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