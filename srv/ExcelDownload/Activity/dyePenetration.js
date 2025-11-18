var async = require('async');
var excelConstants = require('../MainFiles/excelConstants');
var commonFun = require('../MainFiles/form');
var firstRow = 1;
var firstColumn = 1;
var dateRange;


var generateReport = function(workbook,data, projectDetails, callback) {
    excelConstants.fetchDPTReportsData(data, "DPT", function(excelData) {
      if (Array.isArray(excelData) && excelData.length> 0) {
        data['reportName'] = commonFun.reportNames.DPT;
        data['formid'] = commonFun.forms.DPT.formId;
        
        dateRange = excelConstants.dateRangeCalculation(data);
        let details = {};
        if (excelData.length > 0) {
            let record = JSON.parse(JSON.stringify(excelData[0]));
            
            details["lightEquipmentUsed"] = record["Id_6283765367"];
            details["dwellTime"] = record["Id_4987627052"];
            details["extentofExamination"] = record["Id_7899091568"];
            details["minimumLightAvailable"] = record["Id_2367543794"];
            details["cleaner"] = record["Id_7744963100"];
            details["penetrant"] = record["Id_4561933481"];
            details["developer"] = record["Id_3572342520"];

            if(record["Id_4937941932"]) {
                let date = new Date(record["Id_4937941932"]);
                details["cleanerExpirationDate"] = date.getDate()+'-'+(date.getMonth()+1)+'-'+date.getFullYear();
            } else {
                details["cleanerExpirationDate"] = record["Id_4937941932"];
            }

            if(record["Id_7710776665"]) {
                let date = new Date(record["Id_7710776665"]);
                details["penetrantExpirationDate"] = date.getDate()+'-'+(date.getMonth()+1)+'-'+date.getFullYear();
            } else {
                details["penetrantExpirationDate"] = record["Id_7710776665"];
            }
            

            if(record["Id_6048570843"]) {
                let date = new Date(record["Id_6048570843"]);
                details["developerExpirationDate"] = date.getDate()+'-'+(date.getMonth()+1)+'-'+date.getFullYear();
            } else {
                details["developerExpirationDate"] = record["Id_6048570843"];
            }

        }
        excelConstants.fetchReportNumber(data, function(reportNo) {
            if(dateRange.reportNo)
            reportNo = "";
        
            // Create a new worksheet with 10 columns and 12 rows
            var sheet = workbook.createSheet('Dye Penetrant Report', 7, excelData.length+30);
            // Fill some data
            sheet.merge({col:1,row:2},{col:2,row:2});
            sheet.set(1, 2, '');
            sheet.merge({col:3,row:2},{col:6,row:2});

            
            sheet.font(3, 2, {name:'Calibri',sz:'20',family:'3',scheme:'-',bold:'true'});
            sheet.set(3, 2, 'DYE PENETRANT TEST');
            sheet.align(3, 2, 'center');
            sheet.valign(3, 2, 'center');
            count = 1;
            sheet.height(2, 60);
            sheet.set(7, 2, '');

            let labels1 = ['Sr. No.','Weld Joint No.','Assets',	'Type of Joints', 'Segment','DPT Result','Remarks'];
            let projectInfo = ['Project Name', 'Client', 'Date', 'Execution Partner', 'Report No.','Contractor', 'Doc. No.', 'Extent of examination', 'Light Equipment Used', 'Min. Light Avl.', 'Dwell time'];
            // let recordIds = ['Id_7197420905', 'Id_5550856264','Id_2427442970','Id_1561851616','Id_1567869128','Id_6545160103','Id_2888624632','Id_2498739236','Id_5356106134','Id_3420248098'];
    
            let pmc = projectDetails.pmcno || " ";
            let contractor = projectDetails.contractorno || " ";
            let client = projectDetails.clientno || " ";
            var today = new Date();
            var date = today.getDate()+'-'+(today.getMonth()+1)+'-'+today.getFullYear();

            sheet.merge({col:1,row:3},{col:7,row:3});
            sheet.set(1, 3, ' ');
            // Project Details
            sheet.merge({col:1,row:4},{col:2,row:4});
            sheet.set(1, 4, projectInfo[0]);
            sheet.font(1, 4, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.merge({col:3,row:4},{col:7,row:4});
            sheet.set(3, 4, projectDetails.name);

            sheet.merge({col:1,row:5},{col:2,row:5});
            sheet.set(1, 5, projectInfo[1]);
            sheet.font(1, 5, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.merge({col:3,row:5},{col:5,row:5});
            sheet.set(3, 5, client[0].name || " ");
            sheet.set(6, 5, projectInfo[2]);
            sheet.font(6, 5, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.set(7, 5, date);
    
            sheet.merge({col:1,row:6},{col:2,row:6});
            sheet.set(1, 6, projectInfo[3]);
            sheet.font(1, 6, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.merge({col:3,row:6},{col:5,row:6});
            sheet.set(3, 6, pmc[0].name || " ");
            sheet.set(6, 6, dateRange.reportNo?'':projectInfo[4]);
            sheet.font(6, 6, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.set(7, 6, dateRange.reportNo?'':reportNo);

            sheet.merge({col:1,row:7},{col:2,row:7});
            sheet.set(1, 7, projectInfo[5]);
            sheet.font(1, 7, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.merge({col:3,row:7},{col:7,row:7});
            sheet.set(3, 7, contractor[0].name || " ");

            sheet.merge({col:1,row:8},{col:2,row:8});
            sheet.set(1, 8, projectInfo[6]);
            sheet.font(1, 8, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.merge({col:3,row:8},{col:5,row:8});
            sheet.set(3, 8, " ");
            sheet.set(6, 8, projectInfo[7]);
            sheet.font(6, 8, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.set(7, 8, details["extentofExamination"]);

            sheet.merge({col:1,row:9},{col:2,row:9});
            sheet.set(1, 9, projectInfo[8]);
            sheet.font(1, 9, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.merge({col:3,row:9},{col:5,row:9});
            sheet.set(3, 9, details["lightEquipmentUsed"]);
            sheet.set(6, 9, projectInfo[9]);
            sheet.font(6, 9, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.set(7, 9, details["minimumLightAvailable"]);


            sheet.merge({col:1,row:10},{col:2,row:10});
            sheet.set(1, 10, projectInfo[10]);
            sheet.font(1, 10, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.merge({col:3,row:10},{col:7,row:10});
            sheet.set(3, 10, details["dwellTime"]);

            sheet.merge({col:1,row:11},{col:2,row:11});
            sheet.set(1, 11, " ");
            sheet.merge({col:3,row:11},{col:5,row:11});
            sheet.set(3, 11, "Cleaner");
            sheet.align(3, 11, 'center');
            sheet.font(3, 11, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.set(6, 11, "Penetrant");
            sheet.align(6, 11, 'center');
            sheet.font(6, 11, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.set(7, 11, "Developer");
            sheet.font(7, 11, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.align(7, 11, 'center');


            sheet.merge({col:1,row:12},{col:2,row:12});
            sheet.set(1, 12, "Mfg Make");
            sheet.font(1, 12, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.merge({col:3,row:12},{col:5,row:12});
            sheet.set(3, 12, details["cleaner"]);
            sheet.align(3, 12, 'center');

            sheet.set(6, 12, details["penetrant"]);
            sheet.align(6, 12, 'center');

            sheet.set(7, 12, details["developer"]);
            sheet.align(7, 12, 'center');


            sheet.merge({col:1,row:13},{col:2,row:13});
            sheet.set(1, 13, "Batch");
            sheet.font(1, 13, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.merge({col:3,row:13},{col:5,row:13});
            sheet.set(3, 13, " ");
            sheet.set(6, 13, " ");
            sheet.set(7, 13, " ");

            sheet.merge({col:1,row:14},{col:2,row:14});
            sheet.set(1, 14, "Exp. Date");
            sheet.font(1, 14, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.merge({col:3,row:14},{col:5,row:14});
            sheet.set(3, 14, details["cleanerExpirationDate"]);
            sheet.align(3, 14, 'center');
            sheet.set(6, 14, details["penetrantExpirationDate"]);
            sheet.align(6, 14, 'center');
            sheet.set(7, 14, details["developerExpirationDate"]);
            sheet.align(7, 14, 'center');

            sheet.merge({col:1,row:15},{col:7,row:15});
            sheet.set(1, 15, '');
        
            async.forEachSeries(labels1, function(label, nextLabel) {
            sheet.font(count, 16, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.wrap(count, 16, 'true');
            // sheet.font(count, 11, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            // sheet.wrap(count, 11, 'true');
            sheet.width(count, 30);
            sheet.height(16, 40);
            sheet.align(count, 16, 'center');
            sheet.valign(count, 16, 'center')
            count++;
            nextLabel();
            }, function(err1) {
            //Headers line 1
            sheet.set(1, 16, labels1[0]);

            sheet.set(2, 16, labels1[1]);

            sheet.set(3, 16, labels1[2]);
            
            sheet.set(4, 16, labels1[3]);

            sheet.set(5, 16, labels1[4]);
                
            sheet.set(6, 16, labels1[5]);

            sheet.set(7, 16, labels1[6]);

            let rowCount = 17;
            let recordCount = 1;
            

            async.forEachSeries(excelData, function(excelRecord, nextRecord) {
                let record = excelRecord;
                
                
                sheet.set(1, rowCount, recordCount);
                sheet.set(2, rowCount, record["Id_4255312805"]);
                sheet.set(3, rowCount, record["assets"]);
                sheet.set(4, rowCount, record["weldType"]);
                sheet.set(5, rowCount, record["Id_9803380417"]);
                sheet.set(6, rowCount, record["Id_7944967986"]);
                sheet.set(7, rowCount, record["Id_2629607746"]);
                
                
                for(let i=1;i <= 7; i++) {
                sheet.align(i, rowCount, 'center');
                }
                rowCount++;
                recordCount++;
                nextRecord();
                
            }, function(err2){
                // callback(workbook);
                
                

                // rowCount++;

    
                sheet.merge({col:1,row:rowCount},{col:4,row:rowCount});
                sheet.set(1, rowCount, 'Contractor');
                sheet.align(1, rowCount, 'center');
                sheet.font(1, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
    
                sheet.merge({col:5,row:rowCount},{col:7,row:rowCount});
                sheet.set(5, rowCount, 'Client');
                sheet.align(5, rowCount, 'center');
                sheet.font(5, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
    
                rowCount++;
                sheet.set(1, rowCount, 'Name'	);
                sheet.align(1, rowCount, 'center');
                sheet.font(1, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
    
                sheet.merge({col:2,row:rowCount},{col:4,row:rowCount});
                sheet.set(2, rowCount, contractor[0].name || " ");
                sheet.align(2, rowCount, 'center');
    
                sheet.merge({col:5,row:rowCount},{col:7,row:rowCount});
                sheet.set(5, rowCount, client[0].name || " ");
                sheet.align(5, rowCount, 'center');
    
                rowCount++;
                sheet.set(1, rowCount, 'Date'	);
                sheet.align(1, rowCount, 'center');
                sheet.font(1, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
    
                sheet.merge({col:2,row:rowCount},{col:4,row:rowCount});
                sheet.set(2, rowCount, dateRange.vendorDate);
                sheet.align(2, rowCount, 'center');
    
                sheet.merge({col:5,row:rowCount},{col:7,row:rowCount});
                sheet.set(5, rowCount, dateRange.vendorDate);
                sheet.align(5, rowCount, 'center');
                // }
                // data['reportName'] = 'DyePenetration';
                // excelConstants.saveReportNumber(data, function() {
                callback(workbook);
                // })
            })
            });
        })

      }
      else if(excelData.message && data.type=="mail") {
        callback({message:commonFun.messages.noDataFound,status:commonFun.statusCodes.noDataStatusCode});
      }else if(excelData.message && data.type=="download") {
            callback({message:commonFun.messages.noDataFound,status:commonFun.statusCodes.noDataStatusCode});
    
      } else {
        callback(workbook);
      }
    });
}


module.exports = {
    generateReport: generateReport
}