var async = require('async');
var excelConstants = require('../MainFiles/excelConstants');
var commonFun = require('../MainFiles/form');

var firstRow = 2;
var firstColumn = 1;
var dateRange;


var generateReport = function(workbook,data, projectDetails, callback) {
    dateRange = excelConstants.dateRangeCalculation(data);
    
    excelConstants.fetchPipeData(data, function(excelData) {
        if(Array.isArray(excelData) && excelData.length) {
            data['reportName'] = commonFun.reportNames.pipebook;
            data['formid'] = commonFun.reportNames.pipebook;
            excelConstants.fetchReportNumber(data, function(reportNo) {
            // Create a new worksheet with 30 columns and -- rows
            var sheet = workbook.createSheet('PipeBook Report', 30, excelData.length+25);
            // Fill some data
            var rowCount = firstRow;
            sheet.merge({col:1,row:rowCount},{col:4,row:rowCount});
            sheet.set(1, rowCount, ' ');

            sheet.merge({col:5,row:rowCount},{col:26,row:rowCount});

            sheet.font(5, rowCount, {name:'Calibri',sz:'20',family:'3',scheme:'-',bold:'true'});
            sheet.set(5, rowCount, 'PIPE BOOK REPORT');
            sheet.align(5, rowCount, 'center');
            sheet.valign(5, rowCount, 'center');
            count = 1;
            sheet.height(rowCount, 60);

            sheet.merge({col:27,row:rowCount},{col:30,row:rowCount});
            sheet.set(27, rowCount, ' ');

            let labels0 = ['PART A', 'PART B', 'PART C'];
            //labels1 = ['SR.No.', 'PIPE\nNO.', 'Coating\nNo.', 'HEAT\nNO', 'Pipe Length (M)', 'Wall\nThickness\n(mm)', 'Bend Details', 'Concrete Coating', 'STRINGING', 'Joint No.', 'Welding', 'Repair Welding', 'LPT', 'Radiography 1', 'Radiography 2','UT', 'DPT', 'Pre HyrdoTest', 'Joint Coating', 'Trenching', 'Lowering', 'Backfilling', 'TCP', 'Crossing', 'DGPS/Level', 'Final Hydrotest', 'Marker Installtion', 'Restoration', 'Remarks','','','','',''];
            let labels1 = ['SR.No.', 'Chainage in KM', 'PIPE/Fitting NO.', 'Joint No.', 'Coating\nNO.', 'HEAT\n/Batch NO', 'Pipe/Fitting length', 'Wall\nThickness\n(mm)', 'Bend Details', 'Stringing', 'Welding', 'Repair Welding', 'PT', 'Radiography 1','Radiography 2', 'UT', 'Pre Hyrdo Test', 'Coating', 'Trenching', 'Lowering', 'Backfilling', 'DGPS/ Leveling', 'Crossing', 'Final Hydrotest', 'Remarks','','','','',''];
            //labels2 = ['Single\nLength', 'Cumm \nLength', 'Date', 'Bend Details', 'Date', 'Date', 'KM J No.','Date', 'WPS No.',	'Date', 'WPS No.', 'Date', 'Date', 'Date', 'Date', 'Date', 'Date', 'Date', 'Date', 'Date', 'Date', 'Date', 'Date', 'Crossing\nDetails', 'Date', 'Date', 'Date', 'Date'];	
            let labels2 = ['KM J No.', 'Single\nLength', 'Cum \nLength', 'Date', 'Bend Angle', 'Date', 'Date',  'Welder Id',	'Date', 'Welder Id', 'Date','Date', 'Date', 'Date', 'Date', 'Date', 'Date', 'Date', 'Date', 'Date', 'Date', 'Date', 'Crossing\nDetails', 'Date', 'Date', 'Date'];	

            let labels3 = ['FROM JOINT NO.:', 'TO JOINT NO.', 'TOTAL LENGTH OF THE SECTION IN KM', 'TOTAL NO. OF JOINT IN THE SECTION'];
            let labels4 = ['SECTION DETAILS:','From KM JOINT NO.-','TO KM JOINT NO.-','SECTION LENGTH-','MTRS-'];
            let projectInfo = ['Project Name', 'Client', 'Execution Partner', 'Contractor', 'PIPE SIZE, WT & GRADE', 'LOCATION', 'Document No.'];

            let pmc = projectDetails.pmcno|| " ";
            let contractor = projectDetails.contractorno || " ";
            let client = projectDetails.clientno || " ";
            var docNo;
            if(projectDetails.shortname)
            docNo = projectDetails.shortname + "/P/" + reportNo;
            else
            docNo = "P/" + reportNo;
            var today = new Date();
            var date = today.getDate()+'-'+(today.getMonth()+1)+'-'+today.getFullYear();
            rowCount++;
            //Project Details
            sheet.merge({col:1,row:rowCount},{col:4,row:rowCount});
            sheet.set(1, rowCount, projectInfo[0]);
            sheet.font(1, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.merge({col:5,row:rowCount},{col:15,row:rowCount});
            sheet.set(5, rowCount, projectDetails.name);
            sheet.merge({col:16,row:rowCount},{col:30,row:rowCount});
            sheet.set(16, rowCount, ' ');
            rowCount++;
            sheet.merge({col:1,row:rowCount},{col:4,row:rowCount});
            sheet.set(1, rowCount, projectInfo[1]);
            sheet.font(1, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.merge({col:5,row:rowCount},{col:15,row:rowCount});
            sheet.set(5, rowCount, client[0].name || " ");
            sheet.merge({col:16,row:rowCount},{col:30,row:rowCount});
            sheet.set(16, rowCount, ' ');

            rowCount++;
            sheet.merge({col:1,row:rowCount},{col:4,row:rowCount});
            sheet.set(1, rowCount, projectInfo[2]);
            sheet.font(1, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.merge({col:5,row:rowCount},{col:15,row:rowCount});
            sheet.set(5, rowCount, pmc[0].name || " ");
            sheet.merge({col:16,row:rowCount},{col:30,row:rowCount});
            sheet.set(16, rowCount, ' ');
            rowCount++;
            sheet.merge({col:1,row:rowCount},{col:4,row:rowCount});
            sheet.set(1, rowCount, projectInfo[3]);
            sheet.font(1, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.merge({col:5,row:rowCount},{col:15,row:rowCount});
            sheet.set(5, rowCount, contractor[0].name || " ");
            sheet.merge({col:16,row:rowCount},{col:18,row:rowCount});
            sheet.set(16, rowCount, projectInfo[6]);
            sheet.merge({col:19,row:rowCount},{col:30,row:rowCount});
            sheet.set(19, rowCount, docNo);

            rowCount++;
            sheet.merge({col:1,row:rowCount},{col:4,row:rowCount});
            sheet.set(1, rowCount, projectInfo[4]);
            sheet.font(1, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.merge({col:5,row:rowCount},{col:15,row:rowCount});
            sheet.set(5, rowCount, projectDetails.pipediameter+ " & " + projectDetails.grade);
            sheet.merge({col:16,row:rowCount},{col:30,row:rowCount});
            sheet.set(16, rowCount, ' ');
            rowCount++;
            sheet.merge({col:1,row:rowCount},{col:4,row:rowCount});
            sheet.set(1, rowCount, projectInfo[5]);
            sheet.font(1, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
            sheet.merge({col:5,row:rowCount},{col:15,row:rowCount});
            sheet.set(5, rowCount, projectDetails.description);
            sheet.merge({col:16,row:rowCount},{col:30,row:rowCount});
            sheet.set(16, rowCount, ' ');
            rowCount++;
            sheet.merge({col:1,row:rowCount},{col:3,row:rowCount});
            sheet.set(1, rowCount, ' ');
            sheet.merge({col:4,row:rowCount},{col:5,row:rowCount});
            sheet.set(4, rowCount, labels3[0]);
            sheet.font(4, rowCount, {name:'Calibri',sz:'9',family:'3',scheme:'-',bold:'true'});
            sheet.merge({col:6,row:rowCount},{col:7,row:rowCount});

            sheet.set(6, rowCount, projectDetails.chainagefrom);
            sheet.merge({col:8,row:rowCount},{col:9,row:rowCount});
            sheet.set(8, rowCount, labels3[1]);
            sheet.font(8, rowCount, {name:'Calibri',sz:'9',family:'3',scheme:'-',bold:'true'});
            sheet.merge({col:10,row:rowCount},{col:11,row:rowCount});
            sheet.set(10, rowCount, projectDetails.chainageto);
            sheet.merge({col:12,row:rowCount},{col:13,row:rowCount});
            sheet.set(12, rowCount, labels3[2]);
            sheet.font(12, rowCount, {name:'Calibri',sz:'9',family:'3',scheme:'-',bold:'true'});
            sheet.merge({col:14,row:rowCount},{col:17,row:rowCount});
            sheet.set(14, rowCount, projectDetails.projectlength || "Not Found");
            sheet.merge({col:18,row:rowCount},{col:21,row:rowCount});
            sheet.set(18, rowCount, ' ');
            // sheet.set(18, rowCount, labels3[3]);
            // sheet.font(18, rowCount, {name:'Calibri',sz:'9',family:'3',scheme:'-',bold:'true'});
            sheet.merge({col:22,row:rowCount},{col:24,row:rowCount});
            sheet.set(22, rowCount, ' ');
            sheet.merge({col:25,row:rowCount},{col:30,row:rowCount});
            sheet.set(25, rowCount, ' ');
            rowCount++;
            //#Table1 Row
            sheet.height(rowCount, 25);
            sheet.merge({col:1,row:rowCount},{col:22,row:rowCount});
            sheet.set(1, rowCount, labels0[0]);
            sheet.align(1, rowCount, 'center');
            sheet.font(1, rowCount, {name:'Calibri',sz:'16',family:'3',scheme:'-',bold:'true'});
            
            sheet.merge({col:23,row:rowCount},{col:28,row:rowCount});
            sheet.set(23, rowCount, labels0[1]);
            sheet.align(23, rowCount, 'center');
            sheet.font(23, rowCount, {name:'Calibri',sz:'16',family:'3',scheme:'-',bold:'true'});

            sheet.merge({col:29,row:rowCount},{col:30,row:rowCount});
            sheet.set(29, rowCount, labels0[2]);
            sheet.font(29, rowCount, {name:'Calibri',sz:'16',family:'3',scheme:'-',bold:'true'});
            sheet.align(29, rowCount, 'center');
            rowCount++;

    
            async.forEachSeries(labels1, function(label, nextLabel) {
            sheet.font(count, rowCount, {name:'Calibri',sz:'10',family:'3',scheme:'-',bold:'true'});
            sheet.wrap(count, rowCount, 'true');
            sheet.font(count, rowCount+1, {name:'Calibri',sz:'10',family:'3',scheme:'-',bold:'true'});
            sheet.wrap(count, rowCount+1, 'true');
            sheet.width(count, 12);
            sheet.height(rowCount, 40);
            sheet.height(rowCount+1, 30);
            sheet.align(count, rowCount, 'center');
            sheet.align(count, rowCount+1, 'center');
            sheet.valign(count, rowCount, 'center')
            sheet.valign(count, rowCount+1, 'center')
            count++;
            nextLabel();
            }, function(err1) {
                //Headers line 1 #PART-A
                sheet.merge({col:1,row:rowCount},{col:1,row:rowCount+1});
                sheet.set(1, rowCount, labels1[0]);//S.No
                sheet.merge({col:2,row:rowCount},{col:2,row:rowCount+1});
                sheet.set(2, rowCount, labels1[1]);//Chainage
                sheet.merge({col:3,row:rowCount},{col:3,row:rowCount+1});
                sheet.set(3, rowCount, labels1[2]);//Pipe No
                sheet.set(4, rowCount, labels1[3]);//Joint No
                sheet.merge({col:5,row:rowCount},{col:5,row:rowCount+1});
                sheet.set(5, rowCount, labels1[4]);//Coating No
                sheet.merge({col:6,row:rowCount},{col:6,row:rowCount+1});
                sheet.set(6, rowCount, labels1[5]);//Heat No
                sheet.merge({col:7,row:rowCount},{col:8,row:rowCount});
                sheet.set(7, rowCount, labels1[6]);//Pipe Length
                sheet.merge({col:9,row:rowCount},{col:9,row:rowCount+1});
                sheet.set(9, rowCount, labels1[7]);//Wall thickness
                sheet.merge({col:10,row:rowCount},{col:11,row:rowCount});
                sheet.set(10, rowCount, labels1[8]);//Bend Details
                sheet.set(12, rowCount, labels1[9]);//Stringing

                sheet.merge({col:13,row:rowCount},{col:14,row:rowCount});
                sheet.set(13, rowCount, labels1[10]);
                sheet.merge({col:15,row:rowCount},{col:16,row:rowCount});
                sheet.set(15, rowCount, labels1[11]);

                // sheet.set(18, rowCount, labels1[13]);
                sheet.set(17, rowCount, labels1[12]);
                sheet.set(18, rowCount, labels1[13]);
                sheet.set(19, rowCount, labels1[14]);
                sheet.set(20, rowCount, labels1[15]);
                sheet.set(21, rowCount, labels1[16]);
                sheet.set(22, rowCount, labels1[17]);//Joint Coating

                //#Part-B
                sheet.set(23, rowCount, labels1[18]);
                sheet.set(24, rowCount, labels1[19]);
                sheet.set(25, rowCount, labels1[20]);
                sheet.set(26, rowCount, labels1[21]);

                sheet.merge({col:27,row:rowCount},{col:28,row:rowCount});
                sheet.set(27, rowCount, labels1[22]);

                 // #Part-C
                sheet.set(29, rowCount, labels1[23]);

                sheet.merge({col:30,row:rowCount},{col:30,row:rowCount+1});
                sheet.set(30, rowCount, labels1[24]);


                //Headers line 2 #PART-A
                sheet.set(4, rowCount+1, labels2[0]);
                sheet.set(7, rowCount+1, labels2[1]);
                sheet.set(8, rowCount+1, labels2[2]);
                sheet.set(10, rowCount+1, labels2[3]);
                sheet.set(11, rowCount+1, labels2[4]);
                sheet.set(12, rowCount+1, labels2[5]);
                sheet.set(13, rowCount+1, labels2[6]);
                sheet.set(14, rowCount+1, labels2[7]);
                sheet.set(15, rowCount+1, labels2[8]);
                sheet.set(16, rowCount+1, labels2[9]);
                sheet.set(17, rowCount+1, labels2[10]);
                sheet.set(18, rowCount+1, labels2[12]);
                sheet.set(19, rowCount+1, labels2[13]);
                sheet.set(20, rowCount+1, labels2[14]);
                sheet.set(21, rowCount+1, labels2[15]);
                sheet.set(22, rowCount+1, labels2[16]);

                //Headers line 2 #PART-B
                sheet.set(23, rowCount+1, labels2[17]);
                sheet.set(24, rowCount+1, labels2[18]);
                sheet.set(25, rowCount+1, labels2[19]);
                sheet.set(26, rowCount+1, labels2[20]);
                sheet.set(27, rowCount+1, labels2[21]);
                sheet.set(28, rowCount+1, labels2[22]);

                //Headers line 2 #PART-C
                sheet.set(29, rowCount+1, labels2[23]);

                rowCount = rowCount +2;
                // var rowCount = 12;
                var count = 1;
                var cummulative = 0;
                async.forEachSeries(excelData, function(record, nextRecord) {
                    let weldDate; 
                    if (record['Weld Date']) {
                        const datePattern = /^\d{2}-\d{2}-\d{4}$/;
                        if (record['Weld Date'] instanceof Date) {
                            weldDate = record['Weld Date'];
                        }
                        else if (typeof record['Weld Date'] === 'string' && datePattern.test(record['Weld Date'])) {
                            weldDate = record['Weld Date'];
                        }
                        else {
                            weldDate = new Date(record['Weld Date']);
                        }
                    } else {
                        weldDate = null;
                    }
                    if (record['Length (m)'] && parseFloat(record['Length (m)']) != NaN) {
                        cummulative = cummulative + parseFloat(record['Length (m)']);
                    } else {
                        cummulative = cummulative+ 0;
                    }
                    sheet.set(1, rowCount, count);
                    sheet.align(1, rowCount, 'center');
                    sheet.set(2, rowCount, record['KM']);
                    sheet.align(2, rowCount, 'center');
                    sheet.set(3, rowCount, record['Pipe No']);
                    sheet.align(3, rowCount, 'center');
                    sheet.set(4, rowCount, record['Weld Joint Number']);
                    sheet.align(4, rowCount, 'center');
                    sheet.set(5, rowCount, record['Coating No']);
                    sheet.align(5, rowCount, 'center');
                    sheet.set(6, rowCount, record['Heat No']);
                    sheet.align(6, rowCount, 'center');
                    sheet.set(7, rowCount, record['Length (m)'] || 0);
                    sheet.align(7, rowCount, 'center');
                    sheet.set(8, rowCount, parseFloat(cummulative).toFixed(2));
                    sheet.align(8, rowCount, 'center');
                    sheet.set(9, rowCount, record['Wall Thickness']);
                    sheet.align(9, rowCount, 'center');
                    sheet.set(10, rowCount, record['Bend Date'] || " ");
                    sheet.align(10, rowCount, 'center');
                    sheet.set(11, rowCount, record["Bend Details"]);
                    sheet.align(11, rowCount, 'center');
                    sheet.set(12, rowCount, record['Stringing']);
                    sheet.align(12, rowCount, 'center');
                    

                    for(j = 13; j<= 30; j++ ) {
                        sheet.set(j, rowCount, ' ');
                        sheet.align(j, rowCount, 'center');
                    }

                    sheet.set(13, rowCount, weldDate? weldDate :" ");
                    sheet.align(13, rowCount, 'center');
                    sheet.set(14, rowCount, record["Welder Id"]?record["Welder Id"].toString():record["Welder Id"]);
                    sheet.align(14, rowCount, 'center');
                    sheet.set(15, rowCount, record["weldRepair"]);
                    sheet.align(15, rowCount, 'center');
                    sheet.set(16, rowCount, record["repairWelderId"]);
                    sheet.align(16, rowCount, 'center');
                    sheet.set(17, rowCount, record["ndtPt"]);
                    sheet.align(17, rowCount, 'center');
                    sheet.set(18, rowCount, record['Radiography1']);
                    sheet.align(18, rowCount, 'center');
                    sheet.set(19, rowCount, record['Radiography2']);
                    sheet.align(19, rowCount, 'center');
                    sheet.set(20, rowCount, record['Ultrasonic']);
                    sheet.align(20, rowCount, 'center');
                    sheet.set(21, rowCount, record['preHydroDate']);//pre hydro
                    sheet.align(21, rowCount, 'center');
                    
                    sheet.set(22, rowCount, record["Coating"]);
                    sheet.align(22, rowCount, 'center');
                    sheet.set(23, rowCount, record['trenching']);//Trench
                    sheet.align(23, rowCount, 'center');
                    sheet.set(24, rowCount, record["lowering"]);
                    sheet.align(24, rowCount, 'center');
                    sheet.set(25, rowCount, record["backfilling"]);
                    sheet.align(25, rowCount, 'center');
                    sheet.set(26, rowCount, record["DGPS"]);
                    sheet.align(26, rowCount, 'center');
                    sheet.set(27, rowCount, record["crossings"]);
                    sheet.align(27, rowCount, 'center');
                    sheet.set(28, rowCount, record["crossingDetails"]);
                    sheet.align(28, rowCount, 'center');
                    sheet.set(29, rowCount, record["hydrotest"]);
                    sheet.align(29, rowCount, 'center');
                    sheet.set(30, rowCount, " ");
                    sheet.align(30, rowCount, 'center');
                    count++;
                    rowCount++;

                    nextRecord();

                }, function(err2) {
                    sheet.merge({col:1,row:rowCount},{col:2,row:rowCount});
                    sheet.set(1, rowCount, labels4[0]);
                    sheet.merge({col:3,row:rowCount},{col:6,row:rowCount});
                    sheet.set(3, rowCount, projectDetails.name + " " + projectDetails.projectlength);
                    sheet.merge({col:7,row:rowCount},{col:8,row:rowCount});
                    sheet.set(7, rowCount, labels4[1]);
                    sheet.merge({col:9,row:rowCount},{col:11,row:rowCount});
                    sheet.set(9, rowCount, projectDetails.chainagefrom);
                    sheet.merge({col:12,row:rowCount},{col:13,row:rowCount});
                    sheet.set(12, rowCount, labels4[2]);
                    sheet.merge({col:14,row:rowCount},{col:16,row:rowCount});
                    sheet.set(14, rowCount, projectDetails.chainageto);
                    sheet.merge({col:17,row:rowCount},{col:18,row:rowCount});
                    sheet.set(17, rowCount, labels4[3]);
                    sheet.merge({col:19,row:rowCount},{col:21,row:rowCount});
                    sheet.set(19, rowCount, projectDetails.projectlength);
                    sheet.set(22, rowCount, labels4[4]);
                    sheet.merge({col:23,row:rowCount},{col:24,row:rowCount});
                    sheet.set(23, rowCount, '');

                    sheet.merge({col:25,row:rowCount},{col:30,row:rowCount});
                    sheet.set(25, rowCount, ' ');

                    rowCount++;
                    sheet.merge({col:1,row:rowCount},{col:30,row:rowCount});
                    sheet.set(1, rowCount, 'NOTES:');

                    // if(!dateRange.reportNo) {
                    rowCount++;
                    sheet.merge({col:1,row:rowCount},{col:15,row:rowCount});
                    sheet.set(1, rowCount, 'CONTRACTOR');
                    sheet.font(1, rowCount, {name:'Calibri',sz:'14',family:'3',scheme:'-',bold:'true'});
                    sheet.align(1, rowCount, 'center');

                    sheet.merge({col:16,row:rowCount},{col:30,row:rowCount});
                    sheet.set(16, rowCount, 'CLIENT');
                    sheet.font(16, rowCount, {name:'Calibri',sz:'14',family:'3',scheme:'-',bold:'true'});
                    sheet.align(16, rowCount, 'center');

                    rowCount++;
                    sheet.set(1, rowCount, 'Name');
                    sheet.font(1, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
                    sheet.align(1, rowCount, 'center');

                    sheet.merge({col:2,row:rowCount},{col:15,row:rowCount});
                    sheet.set(2, rowCount, contractor[0].name || " ");
                    sheet.align(2, rowCount, 'center');
                    sheet.merge({col:16,row:rowCount},{col:30,row:rowCount});
                    sheet.set(16, rowCount, client[0].name || " ");
                    sheet.align(16, rowCount, 'center');
                    rowCount++;
                    sheet.set(1, rowCount, 'Date');
                    sheet.font(1, rowCount, {name:'Calibri',sz:'12',family:'3',scheme:'-',bold:'true'});
                    sheet.align(1, rowCount, 'center');
                    sheet.merge({col:2,row:rowCount},{col:15,row:rowCount});
                    sheet.set(2, rowCount, dateRange.vendorDate);
                    sheet.align(2, rowCount, 'center');
                    sheet.merge({col:16,row:rowCount},{col:30,row:rowCount});
                    sheet.set(16, rowCount, dateRange.vendorDate);
                    sheet.align(16, rowCount, 'center');
                    // }

                    rowCount++;
                    sheet.merge({col:1,row:rowCount},{col:30,row:rowCount});
                    sheet.set(1, rowCount, ' ');
                    callback(workbook);
                })
            });
        });
        }else if(data.type=="mail" || data.type=="download") {
            callback({message:commonFun.messages.noDataFound,status:commonFun.statusCodes.noDataStatusCode});
        } else {
            callback(workbook);
        }
        
    });
}


module.exports = {
    generateReport: generateReport
}